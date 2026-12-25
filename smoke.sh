mkdir -p shots; P=com.beefnasty96.dollhouse
adb shell settings put global hide_error_dialogs 1
adb shell wm size 960x600; adb shell wm density 120
adb shell settings put secure immersive_mode_confirmations confirmed
adb install android/app/build/outputs/apk/release/app-release.apk
adb logcat -c; adb shell am start -n $P/.MainActivity; sleep 60
adb shell input swipe 325 423 325 423 200; sleep 12
adb shell input swipe 437 571 437 571 200; sleep 12; adb shell input swipe 50 497 50 497 200; sleep 12; adb exec-out screencap -p > shots/1.png
adb pull /sdcard/Pictures/Dollhouse shots/ > shots/files.txt 2>&1; mv shots/Dollhouse/*.jpg shots/photo.jpg
adb logcat -d | grep -E 'CONSOLE|FATAL|ANR in' | tail -60 > shots/log.txt; true
