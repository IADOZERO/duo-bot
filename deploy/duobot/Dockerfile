# Duo Bot's image: the repository's own image (Dockerfile at the root, built as it is) plus the brand's files and
# this product's defaults. Two builds, so the upstream's Dockerfile is never edited (DUOBOT.md):
#   docker build -t duobot-base .
#   docker build -t duo-bot --build-arg BASE=duobot-base deploy/duobot
ARG BASE=duobot-base
FROM ${BASE}
LABEL org.opencontainers.image.source=https://github.com/IADOZERO/duo-bot \
      org.opencontainers.image.title="Duo Bot" \
      org.opencontainers.image.licenses=AGPL-3.0-only
USER root
COPY overlay.ts /tmp/duobot/overlay.ts
COPY assets /tmp/duobot/assets
RUN bun /tmp/duobot/overlay.ts /app /tmp/duobot/assets && rm -rf /tmp/duobot
USER bun
# The source the About screen offers (AGPL-3.0 section 13). The rest would send this product's data, its people's
# feedback and their notifications to the upstream's servers. Each can still be set per client in its .env.
ENV SOURCE_URL=https://github.com/IADOZERO/duo-bot \
    TELEMETRY=off \
    PROBLEM_REPORT_URL=off \
    FEEDBACK_RELAY=false \
    PUSH_SENDER=off
