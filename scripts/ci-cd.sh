#!/bin/bash

set -e

GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log() {
    echo -e "${CYAN}[$(date +'%Y-%m-%d %H:%M:%S')] [CI/CD] $1${NC}"
}

error_handler() {
    echo -e "\n${RED}====================================================="
    log "Pipeline halted due to a critical error!"
    echo -e "=====================================================${NC}"
}

trap 'error_handler' ERR

echo -e "${CYAN}====================================================="
log "🚀 Triggering Manual CI/CD Pipeline Execution"
echo -e "=====================================================${NC}\n"

log "Starting Step: Automated Linting..."
npm run lint
echo -e "${GREEN}Step Succeeded: Linting checks passed ✅${NC}\n"

log "Starting Step: Automated Unit Testing..."
npm run test
echo -e "${GREEN}Step Succeeded: All tests passed ✅${NC}\n"

log "Starting Step: Production Building..."
npm run build
echo -e "${GREEN}Step Succeeded: Build completed successfully ✅${NC}\n"

log "Starting Step: Mock Deployment..."
SOURCE_DIR="dist"
DEPLOY_DIR="mock-production-server"

if [ -d "$DEPLOY_DIR" ]; then
    log "Cleaning existing deployment directory at: $DEPLOY_DIR"
    rm -rf "$DEPLOY_DIR"
fi

log "Deploying production assets to local path: $DEPLOY_DIR..."
cp -r "$SOURCE_DIR" "$DEPLOY_DIR"

echo -e "${GREEN}Step Succeeded: Mock Deployment ✅${NC}"
echo -e "${YELLOW}Application assets are live at: ./$DEPLOY_DIR${NC}\n"

echo -e "${GREEN}====================================================="
log "🎉 Pipeline Finished Successfully! All stages passed."
echo -e "=====================================================${NC}"