# Claude cloud only: use the preinstalled Chromium, and point Playwright's video encoder slot
# at the system ffmpeg (browser downloads are blocked there). Usage: source scripts/cloud-env.sh
QA_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
export PW_CHROMIUM=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell | head -1)
FFREV=$(node -p "require('$QA_DIR/node_modules/playwright-core/browsers.json').browsers.find(b=>b.name==='ffmpeg').revision")
export PLAYWRIGHT_BROWSERS_PATH=/tmp/pw-shim
mkdir -p "$PLAYWRIGHT_BROWSERS_PATH/ffmpeg-$FFREV"
ln -sf /usr/local/bin/ffmpeg "$PLAYWRIGHT_BROWSERS_PATH/ffmpeg-$FFREV/ffmpeg-linux"
# The cloud runs as root, where the Chromium sandbox cannot start. On the server it stays on (default).
export QA_CHROMIUM_SANDBOX=0
echo "QA_CHROMIUM_SANDBOX=0 PW_CHROMIUM=$PW_CHROMIUM PLAYWRIGHT_BROWSERS_PATH=$PLAYWRIGHT_BROWSERS_PATH"
