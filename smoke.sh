mkdir -p shots; P=com.beefnasty96.dollhouse
adb shell wm size 1280x800; adb shell wm density 160
adb shell settings put secure immersive_mode_confirmations confirmed
adb install android/app/build/outputs/apk/release/app-release.apk
adb logcat -c; adb shell am start -n $P/.MainActivity; sleep 30
adb shell input keyevent 4; sleep 5; adb exec-out screencap -p > shots/1.png
adb shell input tap 590 767; sleep 8; adb exec-out screencap -p > shots/2.png
adb shell input swipe 180 690 420 400 1500; sleep 6; adb exec-out screencap -p > shots/3.png
adb shell input tap 1160 32; sleep 5
adb shell input keyevent 3; sleep 4; adb shell am force-stop $P; sleep 3
adb shell am start -n $P/.MainActivity; sleep 40; adb exec-out screencap -p > shots/4.png
adb shell ls /sdcard/Pictures/Dollhouse > shots/files.txt 2>&1
adb logcat -d | grep -E 'CONSOLE|AndroidRuntime|FATAL|render_process' | tail -60 > shots/log.txt; true
