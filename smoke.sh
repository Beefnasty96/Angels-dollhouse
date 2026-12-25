mkdir -p shots; P=com.beefnasty96.dollhouse
adb shell settings put secure immersive_mode_confirmations confirmed
adb install android/app/build/outputs/apk/release/app-release.apk
adb logcat -c; adb shell am start -n $P/.MainActivity; sleep 30
adb shell input keyevent 4; sleep 4
adb shell input swipe 1415 1230 1850 860 2500; sleep 5; adb exec-out screencap -p > shots/1.png
adb shell input tap 2380 95; sleep 5
adb shell input tap 1185 1518; sleep 6; adb shell input tap 480 1390; sleep 6; adb exec-out screencap -p > shots/2.png
adb shell input keyevent 3; sleep 4; adb shell am force-stop $P; sleep 2
adb shell am start -n $P/.MainActivity; sleep 25; adb exec-out screencap -p > shots/3.png
adb shell ls -la /sdcard/Pictures/Dollhouse > shots/files.txt 2>&1
adb logcat -d | grep -E 'CONSOLE|FATAL|render_process' | tail -60 > shots/log.txt; true
