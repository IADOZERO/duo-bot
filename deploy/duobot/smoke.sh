#!/usr/bin/env bash
# Boots an image of Duo Bot with a database of its own and checks what a client would meet: it starts, a first account
# and workspace are made, the brand is ours and the source offered is this repository. Removes all it made.
#   deploy/duobot/smoke.sh <image> [port]     KEEP=1 leaves it running
set -euo pipefail
image=${1:?usage: smoke.sh <image> [port]}
port=${2:-3900}
name=duobot-smoke-$port
url=http://localhost:$port
work=$(mktemp -d)

cleanup() {
  code=$?
  if [ "$code" -ne 0 ]; then docker logs --tail 60 "$name-app" 2>&1 || true; fi
  rm -rf "$work"
  if [ -n "${KEEP:-}" ] && [ "$code" -eq 0 ]; then return; fi
  docker rm -fv "$name-app" "$name-db" > /dev/null 2>&1 || true
  docker network rm "$name" > /dev/null 2>&1 || true
}
trap cleanup EXIT
fail() { echo "FAIL: $1" >&2; exit 1; }

# Made here for this run, and handed over in the environment, so no value reaches a command line or a log.
POSTGRES_PASSWORD=$(openssl rand -hex 16)
AGENTES_SECRET=$(openssl rand -hex 48)
DATABASE_URL="postgres://agentes:$POSTGRES_PASSWORD@$name-db:5432/agentes"
password=$(openssl rand -hex 12)
export POSTGRES_PASSWORD AGENTES_SECRET DATABASE_URL

# The database the repository's compose file pins.
db_image=$(sed -n 's/^ *image: \(pgvector\/pgvector:[^ ]*\)$/\1/p' "$(dirname "$0")/../../docker-compose.yml" | head -1)
docker network create "$name" > /dev/null
docker run -d --name "$name-db" --network "$name" -e POSTGRES_USER=agentes -e POSTGRES_DB=agentes -e POSTGRES_PASSWORD \
  "$db_image" > /dev/null
for _ in $(seq 60); do
  docker exec "$name-db" pg_isready -q -h 127.0.0.1 -U agentes && break
  sleep 1
done
docker run -d --name "$name-app" --network "$name" -p "127.0.0.1:$port:3000" --read-only --tmpfs /tmp \
  -e DATABASE_URL -e AGENTES_SECRET -e PUBLIC_URL="$url" "$image" > /dev/null
for _ in $(seq 90); do
  curl -fs "$url/api/health" > "$work/health" 2> /dev/null && break
  sleep 1
done
grep -q '"status":"ok"' "$work/health" || fail "no answer from /api/health"

post() { curl -fs -b "$work/cookies" -c "$work/cookies" -H "Origin: $url" -H 'Content-Type: application/json' -d "$2" "$url$1"; }
post /api/auth/sign-up/email "{\"name\":\"Smoke\",\"email\":\"owner@smoke.invalid\",\"password\":\"$password\"}" > /dev/null ||
  fail "the first account wasn't made"
post /api/app/organizations '{"name":"Smoke"}' > "$work/org" || fail "the workspace wasn't made"
grep -q generalChannelId "$work/org" || fail "the workspace wasn't made"

curl -fs "$url/" > "$work/index"
grep -q '<title>Duo Bot' "$work/index" || fail "the page's title isn't Duo Bot"
curl -fs --compressed "$url/manifest.webmanifest" > "$work/manifest"
grep -q '"name": "Duo Bot"' "$work/manifest" || fail "the manifest's name isn't Duo Bot"
curl -fs "$url/api/instance" > "$work/instance"
grep -q 'github.com/IADOZERO/duo-bot' "$work/instance" || fail "the source offered isn't this repository"
curl -fs "$url/icon-512.png" > "$work/icon"
cmp -s "$work/icon" "$(dirname "$0")/assets/icon-512.png" || fail "the icon isn't ours"
# AGPL-3.0 section 7(b): the attribution is in the words the About screen loads.
docker exec "$name-app" sh -c 'grep -rqF "agentes.chat</site> by AGENTESCHAT, LLC" /app/apps/web/dist/assets --include=*.js' ||
  fail "the attribution NOTICE requires is not in the app"
echo "OK: $image boots, signs up and carries Duo Bot's brand and the attribution"
if [ -n "${KEEP:-}" ]; then echo "Left running at $url"; fi
