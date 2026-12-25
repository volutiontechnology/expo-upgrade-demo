#!/usr/bin/env bash
# Install an APK on the running emulator and use every part of the app once. Fails if a part does not work, or if the app
# crashes or leaves the front. With an older APK, first checks that an update keeps the saved data.
# Usage: smoke.sh <apk> <output folder> [older apk with the same signature]
set -uo pipefail
APK=$1; OUT=$2; OLD=${3:-}; mkdir -p "$OUT"; RC=0
AAPT="$ANDROID_HOME/build-tools/$(ls "$ANDROID_HOME/build-tools" | sort -V | tail -1)/aapt2"
PKG=$("$AAPT" dump badging "$APK" | sed -n "s/^package: name='\([^']*\)'.*/\1/p")
[ -n "$PKG" ] || { echo "no package name in $APK"; exit 1; }
bad() { echo "::error::$1"; RC=1; }
ok() { echo "OK: $1"; }
shot() { adb exec-out screencap -p > "$OUT/$1.png"; }
ui() { adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb exec-out cat /sdcard/ui.xml > "$OUT/ui.xml"; }
# The first reading after a change can come back empty, so look up to 6 times.
has() { for _ in 1 2 3 4 5 6; do ui; grep -qF "$1" "$OUT/ui.xml" && return 0; sleep 2; done; return 1; }
expect() { if has "$1"; then ok "$2"; else bad "$2: \"$1\" is not on screen"; fi; }
# Press the element whose text is $1, or whose description starts with it (tabs read as "Weather, tab, 2 of 3").
press() {
  for _ in 1 2 3 4 5; do
    ui
    XY=$(python3 - "$OUT/ui.xml" "$1" <<'PY'
import re, sys, xml.etree.ElementTree as E
try: nodes = E.parse(sys.argv[1]).iter('node')
except E.ParseError: nodes = []
for n in nodes:
    if n.get('text') == sys.argv[2] or re.split(r'[,\n]', n.get('content-desc') or '')[0].strip() == sys.argv[2]:
        a, b, c, d = map(int, re.findall(r'-?\d+', n.get('bounds')))
        if d - b > 10 and c - a > 10: print((a + c) // 2, (b + d) // 2); break
PY
)
    if [ -n "$XY" ]; then adb shell input tap $XY; sleep 2; return 0; fi
    sleep 2
  done
  bad "\"$1\" not found"; shot "missing-${1// /-}"; return 1
}
start() { adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; sleep 10; }

if [ -f "$OLD" ]; then
  adb install -r "$OLD" || exit 1
  start; press "Add sample plant"; expect "Basil" "The old version saves a plant"; shot 0-old-version
  adb install -r "$APK" || exit 1
  start; expect "Basil" "The plant is still there after the update"; shot 0-updated
  adb shell pm clear "$PKG" >/dev/null
else
  adb install -r "$APK" || exit 1
fi
adb shell pm grant "$PKG" android.permission.POST_NOTIFICATIONS || true
adb logcat -c
start; shot 1-start
expect "Add sample plant" "The app starts"
press "Add sample plant"; expect "Basil" "A plant is added"
press "Basil"; expect "water every 3 days" "Navigation opens the plant"
press "Remind me in 5 seconds"; expect "Reminder set" "The reminder is set"
sleep 8; adb shell dumpsys notification --noredact > "$OUT/notifications.txt"
if grep -q "Water the Basil" "$OUT/notifications.txt"; then ok "The notification arrives"; else bad "No notification arrived"; fi
shot 2-reminder
adb shell input keyevent 4; sleep 2
press "Weather"; expect "Berlin now" "The API call works"; shot 3-weather
press "Settings"; press "Play drop sound"; expect "Sound finished" "The sound plays to its end"
press "Save backup file"; expect "Backup saved, 1 plants" "The backup file is written and read"; shot 4-settings
adb shell am force-stop "$PKG"; start
expect "Basil" "The plant is still there after a restart"; shot 5-restart

adb logcat -d > "$OUT/logcat.txt"
if grep -q "Process: $PKG" "$OUT/logcat.txt"; then bad "The app crashed"; grep -A20 "FATAL EXCEPTION" "$OUT/logcat.txt" | sed -n 1,40p; fi
grep -E "ReactNativeJS" "$OUT/logcat.txt" | tail -20
adb shell pidof "$PKG" >/dev/null || bad "The app is not running at the end"
FRONT=$(adb shell dumpsys activity activities | grep -E "ResumedActivity" || true)
[[ "$FRONT" == *"$PKG/"* ]] || bad "The app is not in front"
echo "smoke $PKG rc=$RC"; exit $RC
