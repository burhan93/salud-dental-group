#!/usr/bin/env bash
# Save the raw server HTML (no JavaScript) of every URL in a list, named like the
# baseline snapshot (index.html, services__x.html), plus status codes.
# Usage: scripts/audit/fetch_html.sh <base_url> <urls.txt> <out_dir>
base="$1"; list="$2"; out="$3"; mkdir -p "$out"; : > "$out/_status.txt"
while read -r u; do
  [ -z "$u" ] && continue
  p=$(echo "$u" | sed -E 's#^https?://[^/]+##')
  k=$(echo "$p" | sed 's#^/##; s#/$##; s#/#__#g'); [ -z "$k" ] && k=index
  code=$(curl -s -o "$out/$k.html" -w '%{http_code}' "$base$p")
  echo "$p $code" >> "$out/_status.txt"
done < "$list"
echo "fetched $(wc -l < "$out/_status.txt") URLs into $out"
