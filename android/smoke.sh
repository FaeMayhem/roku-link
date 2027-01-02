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
for t in URL Web Web; do tap "$t"; sleep 2; done   # each tap slides the tab bar along
alive
tap "webshare\.tv[^\"]*" || tap Open
sleep 40; alive
S=$(dump); adb exec-out screencap -p > shot.png
say "mini browser" "$(echo "$S" | grep -oE '(text|content-desc)="[^"]+"' | tr '\n' ' ' | cut -c1-1200)"
echo "$S" | grep -q 'Close the browser' || { echo "::error::The mini browser did not open"; exit 1; }
# a page with an ordinary embedded film: the button must light up
tap "https?://[^\"]*"; adb shell input keyevent --longpress KEYCODE_MOVE_END; adb shell input keycombination 113 29; adb shell input keyevent DEL
adb shell input text "https://archive.org/details/night_of_the_living_dead?autoplay=1"; adb shell input keyevent ENTER; sleep 30
for k in 1 2 3; do S=$(dump); echo "$S" | grep -q 'Play on TV  \|▶  Play' && break; adb shell input tap 540 700; sleep 12; done
adb exec-out screencap -p > shot2.png
say "film page" "$(dump | grep -oE 'text="[^"]*(Play on TV|play it on the TV)[^"]*"' | tr '\n' ' ')"
alive
adb shell input keyevent BACK; sleep 3; alive
# sharing a lists link to the app, as Chrome does
adb shell "am start -W -n $P/.MainActivity -a android.intent.action.SEND -t text/plain --es android.intent.extra.TEXT 'https://faemayhem.github.io/roku-link/#lists=H4sIAElcOGsC_6tWSkssK1ayUoiuVioBUkrFmSWpSjoKSqUgTkZJSUGxlb5-akVibkFOql5yfq4-SDIPJOmbX5aaogDUnl8E0lMbC5TILADJGFoa6RmaWegZ6hkZWSrVAgADhaaKZAAAAA'"; sleep 8
dump | grep -q 'Add these lists to this device' || { echo "::error::The shared lists never arrived"; exit 1; }
tap OK; sleep 12; S=$(dump); adb exec-out screencap -p > shot3.png; say "after adding" "$(echo "$S" | grep -oE 'text="[^"]+"' | tr '\n' ' ' | cut -c1-900)"; echo "$S" | grep -q 'Moved favorite' || { echo "::error::The lists were not added"; exit 1; }
say "lists" "arrived, and the favorite is on Home"
say result "still running after all steps"
