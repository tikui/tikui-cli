#!/usr/bin/env bash
set -euo pipefail

PACKAGE=$(node -p "require('./package.json').name")
VERSION=$(node -p "require('./package.json').version")

published() { [ "$(npm view "$PACKAGE@$1" version 2>/dev/null)" = "$1" ]; }

if [[ "$VERSION" != *-* ]]; then
  echo "$VERSION is not a prerelease, skipping"
  exit 0
fi
if [[ ! "$VERSION" =~ ^([0-9]+\.[0-9]+\.[0-9]+)-alpha\.(0|[1-9][0-9]*)$ ]]; then
  echo "$VERSION is not an alpha version like 1.2.3-alpha.0"
  exit 1
fi
RELEASE=${BASH_REMATCH[1]}
ALPHA=${BASH_REMATCH[2]}

if published "$VERSION"; then
  echo "$VERSION is already published, skipping"
  exit 0
fi
if published "$RELEASE"; then
  echo "$RELEASE is already released, an alpha of it cannot be published"
  exit 1
fi
if [ "$ALPHA" -gt 0 ] && ! published "$RELEASE-alpha.$((ALPHA - 1))"; then
  echo "$RELEASE-alpha.$((ALPHA - 1)) must be published before $VERSION"
  exit 1
fi

echo "Publishing $PACKAGE@$VERSION with the alpha tag …"
npm ci
npm run build
npm publish --access public --tag alpha
