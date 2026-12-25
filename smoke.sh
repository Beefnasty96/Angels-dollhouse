mkdir -p shots; P=com.beefnasty96.dollhouse
adb shell settings put global hide_error_dialogs 1
adb shell wm size 960x600; adb shell wm density 120
adb shell settings put secure immersive_mode_confirmations confirmed
adb install android/app/build/outputs/apk/release/app-release.apk
adb logcat -c; adb shell am start -n $P/.MainActivity; sleep 40
adb shell input tap 325 423; sleep 8; adb exec-out screencap -p > shots/1.png
adb shell input tap 893 36; sleep 12
adb shell input tap 437 571; sleep 10; adb shell input tap 50 497; sleep 10; adb exec-out screencap -p > shots/2.png
adb shell input keyevent 4; sleep 5; adb shell input keyevent 4; sleep 5; adb exec-out screencap -p > shots/3.png
adb shell ls -la /sdcard/Pictures/Dollhouse > shots/files.txt 2>&1
adb pull /sdcard/Pictures/Dollhouse shots/ || true; mv shots/Dollhouse/*.jpg shots/photo.jpg || true
adb logcat -d | grep -E 'CONSOLE|FATAL|ANR in' | tail -60 > shots/log.txt; true
