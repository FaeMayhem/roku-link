#!/bin/sh
# Builds roku-link-channel.zip from the channel/ folder (sideload it via the Roku dev installer).
cd "$(dirname "$0")/channel" && rm -f ../roku-link-channel.zip && zip -r ../roku-link-channel.zip manifest source components images web && echo "built roku-link-channel.zip"
