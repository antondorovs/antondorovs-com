#!/usr/bin/env bash
set -euo pipefail

# Run on Timeweb with a trusted archive containing index.html, assets/ and any
# public PHP files this release updates under api/. The archive is caller-owned.
environment=${1:-}
archive=${2:-}
case "$environment" in
  dev|prod) ;;
  *) printf 'Usage: bash deploy-timeweb.sh dev|prod release.tar.gz\n' >&2; exit 2 ;;
esac

site="$(realpath "$HOME")/antondorovs-$environment"
destination="$site/public_html"
[[ -d "$destination" && "$(realpath "$destination")" == "$destination" ]]
for folder in assets api; do
  [[ -d "$destination/$folder" && "$(realpath "$destination/$folder")" == "$destination/$folder" ]]
done

stage="$(mktemp -d /tmp/antondorovs-release.XXXXXXXX)"
pending=''
cleanup() {
  if [[ -n "$pending" ]]; then rm -f -- "$pending"; fi
  rm -rf -- "$stage"
}
trap cleanup EXIT
tar --extract --gzip --file "$archive" --directory "$stage" --no-same-owner --no-same-permissions

[[ -f "$stage/index.html" && -d "$stage/assets" ]]
shopt -s nullglob
api_files=("$stage"/api/*.php)
for source in "${api_files[@]}"; do
  [[ -f "$destination/api/$(basename "$source")" ]]
  php -l "$source"
done
[[ -f "$destination/index.html" ]]

rsync -r --ignore-existing -- "$stage/assets/" "$destination/assets/"

publish() {
  local source=$1 target=$2
  pending="$(mktemp "$(dirname "$target")/.site-release.XXXXXXXX")"
  cp -- "$source" "$pending"
  local permission_source=$target
  if [[ ! -f "$permission_source" ]]; then permission_source="$destination/index.html"; fi
  chmod --reference="$permission_source" "$pending"
  mv -fT -- "$pending" "$target"
  pending=''
}

for source in "${api_files[@]}"; do
  publish "$source" "$destination/api/$(basename "$source")"
done
if [[ -f "$stage/language-credits.html" ]]; then
  publish "$stage/language-credits.html" "$destination/language-credits.html"
fi
publish "$stage/index.html" "$destination/index.html"
printf 'Published %s\n' "$environment"
