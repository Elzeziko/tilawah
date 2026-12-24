<p align="center"><img src="assets/icon.png" width="128" alt="تلاوة"></p>

# تلاوة

تطبيق قرآن كريم بـ Expo SDK 58: تلاوات، مواقيت الصلاة، أذان، ورد وختمة، أذكار وسبحة.

## التشغيل

```bash
npm install
npx eas-cli build -p android --profile preview      # APK
npx eas-cli build -p android --profile development  # development build
npx expo start --dev-client
```

من بعد التثبيت: الإعدادات ← فعّل "تنبيه الأذان والتطبيق مسدود" ← "جرب إشعار الأذان" ← سد التطبيق.

## المصادر

- التلاوات: mp3quran.net
- الآيات: alquran.cloud
- المواقيت: aladhan.com
- أصوات الأذان: https://github.com/Kiwifu/adhan-mp3 و cdn.aladhan.com
  (مستودع Kiwifu ما فيهش ملف رخصة؛ تأكد من الحقوق قبل النشر العام).
