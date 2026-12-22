set -e
./node_modules/.bin/esbuild app.mjs --bundle --target=es2022 --minify --loader:.svg=text --outfile=app.js
