#!/bin/bash
# Prepara o Chromium headless empacotado (@sparticuz/chromium) em /tmp e exporta as variáveis que o
# binário precisa (libs AL2023 + fontes). Uso: source scripts/chromium-env.sh
cd "$(dirname "${BASH_SOURCE[0]}")/.."
if [ ! -x /tmp/chromium ]; then
  AWS_LAMBDA_JS_RUNTIME=nodejs22.x node -e "import('@sparticuz/chromium').then(async m=>{console.log(await m.default.executablePath())})"
fi
export LD_LIBRARY_PATH=/tmp/al2023/lib:/tmp/swiftshader${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}
export FONTCONFIG_PATH=/tmp/fonts
export HOME=/tmp
export REMOTION_BROWSER=/tmp/chromium
export BROWSER=/tmp/chromium
export GL=swangle
