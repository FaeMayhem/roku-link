#!/bin/bash
# Installs the app on an emulator, opens the page, then opens webshare.tv in the mini browser. Fails on a crash.
P=io.github.faemayhem.rokulink
say() { echo "::notice title=$1::$2"; }
dump() { adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb shell cat /sdcard/u.xml 2>/dev/null; }
tap() { # by visible text or label
  local b=$(dump | tr '>' '\n' | grep -E "(text|content-desc)=\"$1\"" | grep -oE 'bounds="\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]"' | tail -1 | grep -oE '[0-9]+' | tr '\n' ' ')
  [ -z "$b" ] && { say "tap $1" "not found"; return 1; }
  set -- $b; adb shell input tap $((($1+$3)/2)) $((($2+$4)/2)); sleep 3; }
alive() { adb shell pidof $P >/dev/null || { say crash "$(adb logcat -d -b crash | tail -25 | tr '\n' '|')"; exit 1; }; }
adb install -r roku-link.apk || exit 1
adb logcat -c; adb shell am start -W -n $P/.MainActivity; sleep 25; alive
say "page text" "$(dump | grep -oE '(text|content-desc)="[^"]+"' | head -30 | tr '\n' ' ')"
adb shell input swipe 250 190 1000 190 200; sleep 1
tap Web; alive
tap Open; adb shell input tap 300 300; sleep 1
say "web tab" "$(dump | grep -oE 'text="[^"]+"' | head -40 | tr '\n' ' ')"
tap "webshare.tv" || tap "webshare.tv Open TV guide"; sleep 35; alive
say "mini browser" "$(dump | grep -oE '(text|content-desc)="[^"]+"' | tr '\n' ' ' | cut -c1-1500)"
adb exec-out screencap -p > shot.png
adb shell input keyevent BACK; sleep 3; alive
say result "still running after all steps"
