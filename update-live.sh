#!/bin/bash
# Runs every map's scraper, checks what it found, and keeps the old list when something looks wrong.
# Used by .github/workflows/live.yml. A map takes part as soon as its folder has a scrape.mjs.
cd "$(dirname "$0")" || exit 1
for f in */scrape.mjs; do m=$(dirname "$f"); old=$(mktemp); cp "$m/live.json" "$old" 2>/dev/null || echo '{}' > "$old"
 if timeout 200 node "$f" > /tmp/$m.log 2>&1 && node -e '
  const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));
  const ok=j.videos.length>=3&&Date.now()-Date.parse(j.updated)<6e5&&j.videos.every(v=>/^\d+$/.test(v.id)&&/^[\w.]+$/.test(v.creator)&&(!v.place||(Math.abs(v.place.lat-51.5)<.4&&Math.abs(v.place.lng+.1)<.6)));
  if(!ok)process.exit(1);console.log(process.argv[2]+": "+j.videos.length+" videos, "+j.videos.filter(v=>v.place).length+" with a place")' "$m/live.json" "$m"
 then :; else echo "::warning::$m kept its old list: $(tail -1 /tmp/$m.log | cut -c1-150)"; [ "$(cat "$old")" = '{}' ] || cp "$old" "$m/live.json"; fi
 sed 's/^/   /' /tmp/$m.log | tail -12
done
