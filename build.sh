#!/bin/sh
# Builds roku-link-channel.zip from the channel/ folder (sideload it via the Roku dev installer).
# The Roku serves the same page as the website, so copy that in first.
cd "$(dirname "$0")" && cp docs/index.html channel/web/index.html && cd channel && rm -f ../roku-link-channel.zip && zip -qr ../roku-link-channel.zip manifest source components images sounds fonts web && echo "built roku-link-channel.zip"
