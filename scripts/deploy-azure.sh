#!/usr/bin/env bash
# Deploys the last commit to Azure Static Web Apps from this machine.
#
# Azure's own build system (Oryx) has to build a Next.js app that has a server,
# so this runs Azure's deploy client in Docker: the image its GitHub Action
# uses. `swa deploy` skips that build, and fails.
set -euo pipefail
cd "$(dirname "$0")/.."

APP=murmur-web-prod
GROUP=murmur-rg
BRANCH=feat/murmur-frontend
IMAGE=mcr.microsoft.com/appsvc/staticappsclient:stable
MIN_FREE_MB=1500
MIN_MEMORY_MB=4000

fail() { echo "Not deployed: $*" >&2; exit 1; }

command -v docker >/dev/null || fail "Docker is not installed."
docker info >/dev/null 2>&1 || fail "Docker is not running."
command -v az >/dev/null || fail "the Azure CLI is not installed."

branch=$(git branch --show-current)
[ "$branch" = "$BRANCH" ] || fail "you are on '$branch'. Deploys run from '$BRANCH'."
[ -z "$(git status --porcelain)" ] || fail "commit or stash your changes first."

free=$(df --output=avail -BM "$(docker info --format '{{.DockerRootDir}}')" | tail -1 | tr -dc 0-9)
[ "$free" -ge "$MIN_FREE_MB" ] ||
  fail "the build needs $MIN_FREE_MB MB of free disk space and there are $free MB."

memory=$(free -m | awk '/^Mem:/ { print $7 }')
[ "$memory" -ge "$MIN_MEMORY_MB" ] ||
  fail "the build needs $MIN_MEMORY_MB MB of free memory and there are $memory MB."

host=$(az staticwebapp show --name "$APP" --resource-group "$GROUP" \
  --query defaultHostname -o tsv) || fail "run 'az login' first."

# Passed to the container by name only, so it never shows in a command line.
DEPLOYMENT_TOKEN=$(az staticwebapp secrets list --name "$APP" --resource-group "$GROUP" \
  --query properties.apiKey -o tsv) || fail "could not read the deployment token."
export DEPLOYMENT_TOKEN
[ -n "$DEPLOYMENT_TOKEN" ] || fail "the deployment token is empty."

echo "Deploying $(git log -1 --format='%h %s') to $APP"

# Only committed files go in, so .env files and local builds stay here. The
# container, and everything it built, is deleted afterwards. The working copy is
# kept in memory, because Azure's client makes a second copy of it on disk.
# Static Web Apps only runs Node 20 and 22, so the build there uses 22.
git archive HEAD | docker run --rm --interactive \
  --tmpfs /murmur:exec,size=3g \
  --tmpfs /root/.npm:size=1g \
  --tmpfs /tmp:exec,size=2g \
  --env DEPLOYMENT_TOKEN \
  --env NODE_VERSION=22 \
  --env NEXT_PUBLIC_API_MOCKING=enabled \
  --env NEXT_PUBLIC_SITE_URL=https://www.get-murmur.com \
  --env NEXT_PUBLIC_SUPPORT_EMAIL=support@ybonesolutions.com \
  --env NEXT_PUBLIC_SITE_LIVE="${NEXT_PUBLIC_SITE_LIVE:-false}" \
  --env NEXT_TELEMETRY_DISABLED=1 \
  --entrypoint bash "$IMAGE" -c '
    set -e
    tar -x -C /murmur
    cd /bin/staticsites
    ./StaticSitesClient upload --workdir /murmur --app / --api "" --outputLocation ""
  '

echo "Deployed: https://$host"
