#!/usr/bin/env bash
# Re-sync the clone with the live WordPress site (run before release if WordPress
# was edited after the snapshot). Requires network access to the original site.
# Usage: scripts/migrate/resync.sh <snapshot_dir>
#   <snapshot_dir>/raw/urls_all.txt   list of URLs (docs/audit/urls-original.txt)
#   <snapshot_dir>/raw/api_pages.json WP REST /wp/v2/pages?per_page=100
set -euo pipefail
S="$1"; R="$(cd "$(dirname "$0")/../.." && pwd)"; B=https://www.saluddentalgroupnm.com
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"
mkdir -p "$S/html" "$S/special/html" "$S/special/raw" "$S/special2/html" "$S/special2/raw" "$S/fetch-cache"
ln -sfn "$S/fetch-cache" "$S/special/fetch-cache"; ln -sfn "$S/fetch-cache" "$S/special2/fetch-cache"
echo '[]' > "$S/special/raw/api_pages.json"; echo '[]' > "$S/special2/raw/api_pages.json"
while read -r u; do
  k=$(echo "$u" | sed "s#$B##; s#^/##; s#/\$##; s#/#__#g"); [ -z "$k" ] && k=index
  curl -s -A "$UA" "$u" -o "$S/html/$k.html"
done < "$S/raw/urls_all.txt"
sleep 4
cd "$R"
python3 -I scripts/migrate/extract_pages.py "$S" . > "$S/extract.log"
cp content/manifest.json "$S/manifest.bak"
special() { # url key target
  echo "$1" > "$3/raw/urls_all.txt"
  python3 -I scripts/migrate/extract_pages.py "$3" . >> "$S/extract.log"
}
curl -s -A "$UA" "$B/this-does-not-exist/" -o "$S/special/html/this-does-not-exist.html"
curl -s -A "$UA" "$B/?s=dentist" -o "$S/special/html/?s=dentist.html"
sleep 4
special "$B/this-does-not-exist/" x "$S/special"
mv content/pages/this-does-not-exist.json content/special-404.json
mv public/assets/css/p/this-does-not-exist.css public/assets/css/p/_404.css
special "$B/?s=dentist" x "$S/special"
mv "content/pages/?s=dentist.json" content/special-search.json
mv "public/assets/css/p/?s=dentist.css" public/assets/css/p/_search.css
: > "$S/special2/raw/urls_all.txt"
for p in tag/services author/slddpnm category/blog; do
  curl -s -A "$UA" "$B/$p/" -o "$S/special2/html/$(echo $p | sed 's#/#__#g').html"; echo "$B/$p/" >> "$S/special2/raw/urls_all.txt"
done
sleep 4
python3 -I scripts/migrate/extract_pages.py "$S/special2" . >> "$S/extract.log"
for k in tag__services author__slddpnm category__blog; do
  mv "content/pages/$k.json" "content/special-$k.json"; mv "public/assets/css/p/$k.css" "public/assets/css/p/_$k.css"
done
cp "$S/manifest.bak" content/manifest.json
python3 -I scripts/migrate/build_components.py "$S" .
python3 -I scripts/migrate/build_search_index.py .
echo "resync done: $(grep -c '^ok' "$S/extract.log") pages extracted"
