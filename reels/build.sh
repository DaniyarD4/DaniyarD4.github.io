#!/bin/sh
# Сборка минифицированных файлов для страницы /reels/.
# Править нужно css/site.css и js/app.js, а в index.html подключены site.min.css и app.min.js.
# Нужны: npm i lightningcss-cli terser
set -e
cd "$(dirname "$0")"
npx lightningcss --minify --targets '>= 0.5%' css/site.css -o css/site.min.css
npx terser js/app.js --compress --mangle --output js/app.min.js
