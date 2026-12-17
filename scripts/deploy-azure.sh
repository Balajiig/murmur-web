#!/usr/bin/env bash
# Build Murmur on this machine and zip-deploy it to Azure App Service.
# No Docker, no GitHub Actions. Run from anywhere: ./scripts/deploy-azure.sh
# Override names if needed: APP=my-other-name ./scripts/deploy-azure.sh
set -euo pipefail

RG="${RG:-murmur-rg}"
APP="${APP:-murmur-web}"

cd "$(dirname "$0")/.."

echo "Node $(node -v)"
az account show --query user.name -o tsv >/dev/null || { echo "Run: az login"; exit 1; }
command -v zip >/dev/null || { echo "Install zip first: sudo apt install zip"; exit 1; }

echo "1/4 Installing and building"
npm ci
npm run build

STANDALONE=.next/standalone
[ -f "$STANDALONE/server.js" ] || {
  echo "No standalone build found. next.config.ts needs: output: \"standalone\""
  exit 1
}

echo "2/4 Adding static files"
cp -r public "$STANDALONE/"
mkdir -p "$STANDALONE/.next"
cp -r .next/static "$STANDALONE/.next/"

# Secrets never leave this machine (.env holds Azure login details).
# NEXT_PUBLIC_* values are already baked into the build.
rm -f "$STANDALONE"/.env*

echo "3/4 Zipping"
rm -f deploy.zip
(cd "$STANDALONE" && zip -qr ../../deploy.zip . -x '.env*')
du -h deploy.zip

echo "4/4 Uploading to $APP"
az webapp deploy -g "$RG" -n "$APP" --src-path deploy.zip --type zip --clean true

echo "Done: https://$APP.azurewebsites.net"
