mkdir -p shots; P=com.beefnasty96.dollhouse
adb install android/app/build/outputs/apk/release/app-release.apk
adb logcat -c; adb shell am start -n $P/.MainActivity; sleep 45; adb exec-out screencap -p > shots/1.png
S=$(adb shell wm size | grep -o '[0-9]*x[0-9]*' | tail -1); echo $S > shots/size.txt
adb shell input keyevent 4; sleep 8; adb exec-out screencap -p > shots/2.png
adb shell input keyevent 3; sleep 4; adb shell am force-stop $P; adb root; sleep 4; adb shell ls -la /data/data/$P/files > shots/files.txt 2>&1
adb shell am start -n $P/.MainActivity; sleep 35; adb exec-out screencap -p > shots/3.png
adb logcat -d | grep -iE 'chromium|AndroidRuntime|dollhouse' | tail -80 > shots/log.txt; true
