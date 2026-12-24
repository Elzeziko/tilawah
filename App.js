import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text as RNText, TextInput, FlatList, Pressable, ScrollView, Modal, Alert, StatusBar, ActivityIndicator, Animated, Platform, useWindowDimensions, Easing, Switch, Vibration, AppState } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFonts } from 'expo-font';
import { requireOptionalNativeModule } from 'expo';
import { Tajawal_500Medium } from '@expo-google-fonts/tajawal/500Medium';
import { Tajawal_800ExtraBold } from '@expo-google-fonts/tajawal/800ExtraBold';
import { Amiri_700Bold } from '@expo-google-fonts/amiri/700Bold';
import { Cairo_500Medium } from '@expo-google-fonts/cairo/500Medium';
import { Cairo_800ExtraBold } from '@expo-google-fonts/cairo/800ExtraBold';
import { Almarai_400Regular } from '@expo-google-fonts/almarai/400Regular';
import { Almarai_800ExtraBold } from '@expo-google-fonts/almarai/800ExtraBold';
import { Changa_500Medium } from '@expo-google-fonts/changa/500Medium';
import { Changa_800ExtraBold } from '@expo-google-fonts/changa/800ExtraBold';
import { ElMessiri_500Medium } from '@expo-google-fonts/el-messiri/500Medium';
import { ElMessiri_700Bold } from '@expo-google-fonts/el-messiri/700Bold';
import { ReemKufi_500Medium } from '@expo-google-fonts/reem-kufi/500Medium';
import { ReemKufi_700Bold } from '@expo-google-fonts/reem-kufi/700Bold';
import { NotoKufiArabic_500Medium } from '@expo-google-fonts/noto-kufi-arabic/500Medium';
import { NotoKufiArabic_800ExtraBold } from '@expo-google-fonts/noto-kufi-arabic/800ExtraBold';
import { IBMPlexSansArabic_500Medium } from '@expo-google-fonts/ibm-plex-sans-arabic/500Medium';
import { IBMPlexSansArabic_700Bold } from '@expo-google-fonts/ibm-plex-sans-arabic/700Bold';
import { ScheherazadeNew_500Medium } from '@expo-google-fonts/scheherazade-new/500Medium';
import { ScheherazadeNew_700Bold } from '@expo-google-fonts/scheherazade-new/700Bold';
import { ArefRuqaa_400Regular } from '@expo-google-fonts/aref-ruqaa/400Regular';
import { ArefRuqaa_700Bold } from '@expo-google-fonts/aref-ruqaa/700Bold';
import { Lateef_500Medium } from '@expo-google-fonts/lateef/500Medium';
import { Lateef_800ExtraBold } from '@expo-google-fonts/lateef/800ExtraBold';

let FS = null;
try { if (Platform.OS !== 'web') FS = require('expo-file-system'); } catch (e) {}
let Loc = null;
try { Loc = require('expo-location'); } catch (e) {}

let N = null;
try { if (Platform.OS !== 'web') { N = require('expo-notifications'); N.setNotificationHandler({ handleNotification: async (n) => { const test = !!n.request.content.data?.test; return { shouldShowBanner: test, shouldShowList: true, shouldPlaySound: test, shouldSetBadge: false }; } }); } } catch (e) { N = null; }

// الوحدة المحلية modules/prayer-notif (أندرويد فقط)
const Live = Platform.OS === 'android' ? requireOptionalNativeModule('PrayerNotif') : null;

const SURAHS = 'الفاتحة,البقرة,آل عمران,النساء,المائدة,الأنعام,الأعراف,الأنفال,التوبة,يونس,هود,يوسف,الرعد,إبراهيم,الحجر,النحل,الإسراء,الكهف,مريم,طه,الأنبياء,الحج,المؤمنون,النور,الفرقان,الشعراء,النمل,القصص,العنكبوت,الروم,لقمان,السجدة,الأحزاب,سبأ,فاطر,يس,الصافات,ص,الزمر,غافر,فصلت,الشورى,الزخرف,الدخان,الجاثية,الأحقاف,محمد,الفتح,الحجرات,ق,الذاريات,الطور,النجم,القمر,الرحمن,الواقعة,الحديد,المجادلة,الحشر,الممتحنة,الصف,الجمعة,المنافقون,التغابن,الطلاق,التحريم,الملك,القلم,الحاقة,المعارج,نوح,الجن,المزمل,المدثر,القيامة,الإنسان,المرسلات,النبأ,النازعات,عبس,التكوير,الانفطار,المطففين,الانشقاق,البروج,الطارق,الأعلى,الغاشية,الفجر,البلد,الشمس,الليل,الضحى,الشرح,التين,العلق,القدر,البينة,الزلزلة,العاديات,القارعة,التكاثر,العصر,الهمزة,الفيل,قريش,الماعون,الكوثر,الكافرون,النصر,المسد,الإخلاص,الفلق,الناس'.split(',');
const RECITERS = [
  { id: 'afs', name: 'مشاري راشد العفاسي', url: 'https://server8.mp3quran.net/afs/', color: '#1f6f78' },
  { id: 'basit', name: 'عبد الباسط عبد الصمد', url: 'https://server7.mp3quran.net/basit/', color: '#7a4a9e' },
  { id: 'minsh', name: 'محمد صديق المنشاوي', url: 'https://server10.mp3quran.net/minsh/', color: '#9c5b2e' },
  { id: 'husr', name: 'محمود خليل الحصري', url: 'https://server13.mp3quran.net/husr/', color: '#2e5c9c' },
  { id: 'sds', name: 'عبد الرحمن السديس', url: 'https://server11.mp3quran.net/sds/', color: '#8c3b52' },
  { id: 'maher', name: 'ماهر المعيقلي', url: 'https://server12.mp3quran.net/maher/', color: '#4d6b2f' },
  { id: 'yasser', name: 'ياسر الدوسري', url: 'https://server11.mp3quran.net/yasser/', color: '#c0473a' },
  { id: 'shur', name: 'سعود الشريم', url: 'https://server7.mp3quran.net/shur/', color: '#0f7a55' },
  { id: 'ajm', name: 'أحمد العجمي', url: 'https://server10.mp3quran.net/ajm/', color: '#5a55b5' },
  { id: 'qtm', name: 'ناصر القطامي', url: 'https://server6.mp3quran.net/qtm/', color: '#b07a0c' },
  { id: 's_gmd', name: 'سعد الغامدي', url: 'https://server7.mp3quran.net/s_gmd/', color: '#1f6f78' },
  { id: 'frs_a', name: 'فارس عباد', url: 'https://server8.mp3quran.net/frs_a/', color: '#7a4a9e' },
  { id: 'hthfi', name: 'علي الحذيفي', url: 'https://server9.mp3quran.net/hthfi/', color: '#9c5b2e' },
  { id: 'ayyub', name: 'محمد أيوب', url: 'https://server8.mp3quran.net/ayyub/', color: '#2e5c9c' },
];
const BASE = RECITERS.map((r) => r.id);
const AYAT = '7 286 200 176 120 165 206 75 129 109 123 111 43 52 99 128 111 110 98 135 112 78 118 64 77 227 93 88 69 60 34 30 73 54 45 83 182 88 75 85 54 53 89 59 37 35 38 29 18 45 60 49 62 55 78 96 29 22 24 13 14 11 11 18 12 12 30 52 52 44 28 28 20 56 40 31 50 40 46 42 29 19 36 25 22 17 19 26 30 20 15 21 11 8 8 19 5 8 8 11 11 8 3 9 5 4 7 3 6 3 5 4 5 6'.split(' ');
const DARK = { bg: '#071412', card: '#0f211e', line: '#1d3632', text: '#f3f7f5', sub: '#8fa8a2', hero: '#14433b' };
const LIGHT = { bg: '#f6f4ee', card: '#ffffff', line: '#e7e2d3', text: '#14211e', sub: '#66756f', hero: '#1f6f60' };
const ACCENTS = [['ذهبي', '#e6bc6a', '#a87818'], ['أخضر', '#5fd39a', '#177a4c'], ['أزرق', '#6fb6ff', '#1d68b8'], ['وردي', '#f29bb5', '#b03a62'], ['بنفسجي', '#b9a2ff', '#6444c0']];
const FONTS = [['tajawal', 'تجوال', 'Tajawal_500Medium', 'Tajawal_800ExtraBold'], ['cairo', 'القاهرة', 'Cairo_500Medium', 'Cairo_800ExtraBold'], ['almarai', 'المراعي', 'Almarai_400Regular', 'Almarai_800ExtraBold'], ['amiri', 'أميري', 'Amiri_700Bold', 'Amiri_700Bold'], ['changa', 'تشانغا', 'Changa_500Medium', 'Changa_800ExtraBold'], ['el-messiri', 'المسيري', 'ElMessiri_500Medium', 'ElMessiri_700Bold'], ['reem-kufi', 'ريم كوفي', 'ReemKufi_500Medium', 'ReemKufi_700Bold'], ['noto-kufi-arabic', 'نوتو كوفي', 'NotoKufiArabic_500Medium', 'NotoKufiArabic_800ExtraBold'], ['ibm-plex-sans-arabic', 'بلكس', 'IBMPlexSansArabic_500Medium', 'IBMPlexSansArabic_700Bold'], ['scheherazade-new', 'شهرزاد', 'ScheherazadeNew_500Medium', 'ScheherazadeNew_700Bold'], ['aref-ruqaa', 'رقعة', 'ArefRuqaa_400Regular', 'ArefRuqaa_700Bold'], ['lateef', 'لطيف', 'Lateef_500Medium', 'Lateef_800ExtraBold']];
let F = FONTS[0][2], FB = FONTS[0][3];
const FQ = 'Amiri_700Bold';
let C, T, S;
const WORDS = {
  'الإعدادات': ['Réglages', 'Settings'],
  'المظهر': ['Apparence', 'Appearance'],
  'ليلي': ['Sombre', 'Dark'],
  'نهاري': ['Clair', 'Light'],
  'نوع الخط': ['Police', 'Font'],
  'اللغة': ['Langue', 'Language'],
  'مفعّل': ['Activé', 'On'],
  'متوقف': ['Désactivé', 'Off'],
  'إشعار الصلاة': ['Notification de prière', 'Prayer notification'],
  'إضافة قارئ': ['Ajouter', 'Add reciter'],
  'الأذان': ['Adhan', 'Adhan'],
  'مكتبتي': ['Bibliothèque', 'Library'],
  'البحث': ['Recherche', 'Search'],
  'الرئيسية': ['Accueil', 'Home'],
  'تلاوة': ['Tilawah', 'Tilawah'],
  'الفجر': ['Fajr', 'Fajr'],
  'الظهر': ['Dhuhr', 'Dhuhr'],
  'العصر': ['Asr', 'Asr'],
  'المغرب': ['Maghrib', 'Maghrib'],
  'العشاء': ['Isha', 'Isha'],
  'أم القرى': ['Umm al-Qura', 'Umm al-Qura'],
  'رابطة العالم': ['Ligue mondiale', 'World League'],
  'الموقع المختار': ['Lieu choisi', 'Selected location'],
  'صوت الأذان': ['Voix de l’adhan', 'Adhan voice'],
  'طريقة الحساب': ['Méthode de calcul', 'Calculation method'],
  'تغيير': ['Modifier', 'Change'],
  'تعديل': ['Modifier', 'Edit'],
  'تم': ['OK', 'Done'],
  'القرّاء': ['Récitateurs', 'Reciters'],
  'السور': ['Sourates', 'Surahs'],
  'سورة': ['Sourate', 'Surah'],
  'آية': ['versets', 'verses'],
  'الآية': ['Verset', 'Verse'],
  'كل الآيات': ['Tous les versets', 'All verses'],
  'عرض الآيات': ['Voir les versets', 'Show verses'],
  'قرّاء وروايات أخرى': ['Autres récitateurs', 'More reciters'],
  'القرّاء والروايات': ['Récitateurs', 'Reciters'],
  'ابحث عن سورة': ['Chercher une sourate', 'Search a surah'],
  'اسم السورة أو رقمها': ['Nom ou numéro', 'Name or number'],
  'اسم القارئ أو الرواية': ['Récitateur ou riwaya', 'Reciter or riwaya'],
  'ابحث عن مدينة': ['Chercher une ville', 'Search a city'],
  'عدد النتائج:': ['Résultats :', 'Results:'],
  'بصوت': ['par', 'by'],
  'الكل': ['Tous', 'All'],
  'الصلاة القادمة': ['Prochaine prière', 'Next prayer'],
  'بعد': ['Dans', 'In'],
  'س و': ['h', 'h'],
  'د': ['min', 'min'],
  'متابعة الاستماع من': ['Reprendre à', 'Resume from'],
  'تشغيل أول سورة': ['Lire la première', 'Play first'],
  'المفضلة': ['Favoris', 'Favorites'],
  'التحميلات': ['Téléchargements', 'Downloads'],
  'عرض المزيد': ['Voir plus', 'Show more'],
  'عرض أقل': ['Voir moins', 'Show less'],
  'اختر الموقع': ['Choisir le lieu', 'Choose location'],
  'اختر الأذان': ['Choisir l’adhan', 'Choose adhan'],
  'استعمال موقعي الحالي': ['Ma position actuelle', 'Use my location'],
  'حسب موقع الهاتف': ['Position du téléphone', 'Phone location'],
  'اختيار يدوي': ['Choix manuel', 'Manual'],
  'الأذان مفعّل': ['Adhan activé', 'Adhan on'],
  'تفعيل الأذان': ['Activer l’adhan', 'Enable adhan'],
  'الإشعار مفعّل': ['Notification activée', 'Notification on'],
  'تفعيل الإشعار': ['Activer la notification', 'Enable notification'],
  'إيقاف الصوت': ['Arrêter le son', 'Stop sound'],
  'يُرفع عند دخول الوقت والتطبيق مفتوح': ['À l’heure, appli ouverte', 'At prayer time, app open'],
  'الأذان متوقف': ['Adhan désactivé', 'Adhan off'],
  'لون التطبيق': ['Couleur', 'App color'],
  'ذهبي': ['Or', 'Gold'],
  'أخضر': ['Vert', 'Green'],
  'أزرق': ['Bleu', 'Blue'],
  'وردي': ['Rose', 'Pink'],
  'بنفسجي': ['Violet', 'Purple'],
  'تكرار': ['Répéter', 'Repeat'],
  'النوم': ['Sommeil', 'Sleep'],
  'دقيقة': ['min', 'min'],
  'مواقيت الأيام القادمة': ['Horaires sur 30 jours', 'Next 30 days'],
  'اتجاه القبلة': ['Direction de la Qibla', 'Qibla direction'],
  'كل القرّاء': ['Tous', 'All reciters'],
  'ديالي': ['Les miens', 'Mine'],
  'روايات': ['riwayat', 'riwayat'],
  'اختر الصوت اللي بغيتي تسمع': ['Choisissez la voix', 'Pick a voice'],
  'يخدم والتطبيق مسدود': ['Fonctionne appli fermée', 'Works with app closed'],
  'داخل التطبيق، بالإنترنت': ['Dans l’appli, en ligne', 'In app, online'],
  'تنبيه الأذان والتطبيق مسدود': ['Alerte appli fermée', 'Alert when app is closed'],
  'مجدول لمدة 14 يوم': ['Programmé sur 14 jours', 'Scheduled for 14 days'],
  'أذان خاص بالفجر': ['Adhan spécial Fajr', 'Special Fajr adhan'],
  'الصلاة خير من النوم': ['La prière vaut mieux que le sommeil', 'Prayer is better than sleep'],
  'جرب إشعار الأذان': ['Tester la notification', 'Test notification'],
  'تجربة الأذان': ['Test de l’adhan', 'Adhan test'],
  'سد التطبيق دابا، الأذان غادي يتسمع من بعد 10 ثواني.': ['Fermez l’appli, l’adhan sonne dans 10 s.', 'Close the app, adhan plays in 10 s.'],
  'محفوظة فالهاتف وتخدم بلا إنترنت': ['Enregistrés, disponibles hors ligne', 'Saved, works offline'],
  'ميغا': ['Mo', 'MB'],
  'تصفح السور': ['Voir les sourates', 'Browse surahs'],
  'تشغيل الكل': ['Tout lire', 'Play all'],
  'تشغيل عشوائي': ['Aléatoire', 'Shuffle'],
  'الورد اليومي': ['Wird du jour', 'Daily wird'],
  'الأذكار': ['Adhkar', 'Adhkar'],
  'السبحة': ['Tasbih', 'Tasbih'],
  '114 سورة': ['114 sourates', '114 surahs'],
  'إشعار العدّ التنازلي': ['Compte à rebours', 'Countdown'],
  'الوقت المتبقي للصلاة القادمة': ['Temps avant la prière', 'Time to next prayer'],
  'كتسمع دابا': ['En lecture', 'Now playing'],
  'تحميل': ['Télécharger', 'Download'],
  'الأحد': ['Dimanche', 'Sunday'],
  'الاثنين': ['Lundi', 'Monday'],
  'الثلاثاء': ['Mardi', 'Tuesday'],
  'الأربعاء': ['Mercredi', 'Wednesday'],
  'الخميس': ['Jeudi', 'Thursday'],
  'الجمعة': ['Vendredi', 'Friday'],
  'السبت': ['Samedi', 'Saturday']
};
let L = 'ar';
const tr = (v) => {
  if (L === 'ar' || typeof v !== 'string') return v;
  const [, a, core, b] = v.match(/^([\s،:]*)(.*?)([\s،]*)$/s);
  const w = WORDS[core];
  return w ? a + w[L === 'fr' ? 0 : 1] + b.replace('،', ',') : v;
};
function Text({ children, ...p }) { return <RNText {...p}>{Array.isArray(children) ? children.map(tr) : tr(children)}</RNText>; }
const say = (a, b, c) => Alert.alert(tr(a), tr(b), c);
let themeKey;
const applyTheme = (dark = true, a = 0, lang = 'ar', font = 'tajawal') => {
  L = lang;
  const key = [dark, a, lang, font].join();
  if (themeKey === key) return;
  themeKey = key;
  [, , F, FB] = FONTS.find((f) => f[0] === font) || FONTS[0];
  C = { ...(dark ? DARK : LIGHT), gold: ACCENTS[a][dark ? 1 : 2], on: dark ? '#08201b' : '#ffffff' };
  T = { color: C.text, textAlign: 'right', fontFamily: F, fontSize: 15 };
  S = { ...T, color: C.sub, fontSize: 13 };
};
applyTheme();
const ROW = { flexDirection: 'row-reverse', alignItems: 'center', gap: 12 };
const rec = (id) => RECITERS.find((r) => r.id === id) || RECITERS[0];
const addReciters = (list) => list.forEach((x) => { if (!RECITERS.some((y) => y.id === x.id)) RECITERS.push(x); });
const info = (k) => { const [r, n] = k.split(':'); return { r: rec(r), n: +n, name: SURAHS[n - 1] }; };
const urlOf = (k) => { const i = info(k); return i.r.url + String(i.n).padStart(3, '0') + '.mp3'; };
const localFile = (k) => new FS.File(FS.Paths.document, k.replace(':', '_') + '.mp3');
const fmt = (s) => { s = Math.floor(s || 0); const h = Math.floor(s / 3600); return (h ? h + ':' : '') + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const AR = '٠١٢٣٤٥٦٧٨٩';
const norm = (s) => s.replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[٠-٩]/g, (d) => AR.indexOf(d)).trim();
const SLEEPS = [0, 15, 30, 60];
const PAGES = ['adhan', 'library', 'home'];
const TITLES = ['الأذان', 'مكتبتي', 'الرئيسية'];
const HOME = 2;
const COLORS = ['#1f6f78', '#7a4a9e', '#9c5b2e', '#2e5c9c', '#8c3b52', '#4d6b2f', '#c0473a', '#0f7a55', '#5a55b5', '#b07a0c'];
// أصوات مدمجة فالتطبيق: تخدم بلا إنترنت وفي الإشعار والتطبيق مسدود
const LOCAL = {
  makkah: [require('./assets/sounds/adhan_makkah.mp3'), 'الحرم المكي، علي ملا'],
  madina: [require('./assets/sounds/adhan_madina.mp3'), 'الحرم المدني'],
  aqsa: [require('./assets/sounds/adhan_aqsa.mp3'), 'المسجد الأقصى'],
  maghrib: [require('./assets/sounds/adhan_maghrib.mp3'), 'أذان مغربي، كمال المرعوش'],
  mishary: [require('./assets/sounds/adhan_mishary.mp3'), 'مشاري العفاسي'],
  qatami: [require('./assets/sounds/adhan_qatami.mp3'), 'ناصر القطامي'],
  minshawi: [require('./assets/sounds/adhan_minshawi.mp3'), 'محمد صديق المنشاوي'],
  basit: [require('./assets/sounds/adhan_basit.mp3'), 'عبد الباسط عبد الصمد'],
  refaat: [require('./assets/sounds/adhan_refaat.mp3'), 'محمد رفعت'],
  fajr: [require('./assets/sounds/adhan_fajr.mp3'), 'أذان الفجر، مكة'],
};
const ONLINE = {
  'a1': ['https://cdn.aladhan.com/audio/adhans/a1.mp3', 'أحمد النفيس'],
  'a9': ['https://cdn.aladhan.com/audio/adhans/a9.mp3', 'مشاري العفاسي 1'],
  'a7': ['https://cdn.aladhan.com/audio/adhans/a7.mp3', 'مشاري العفاسي 2'],
  'a4': ['https://cdn.aladhan.com/audio/adhans/a4.mp3', 'مشاري العفاسي 3'],
  'a11-mansour-al-zahrani': ['https://cdn.aladhan.com/audio/adhans/a11-mansour-al-zahrani.mp3', 'منصور الزهراني'],
  'a2': ['https://cdn.aladhan.com/audio/adhans/a2.mp3', 'مصطفى أوزجان'],
  'mala2': ['https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Ali_Ibn_Ahmad_Mala_2_-_Al_Haram_Al_Maki_%28%D8%B9%D9%84%D9%8A_%D8%A8%D9%86_%D8%A3%D8%AD%D9%85%D8%AF_%D9%85%D9%84%D8%A7_-_%D8%A7%D9%84%D8%AD%D8%B1%D9%85_%D8%A7%D9%84%D9%85%D9%83%D9%8A%29.mp3', 'علي ملا، الحرم المكي 2'],
  'madina2': ['https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Adhan_Al_Haram_Al_Madani_-_Al_Madinah_2_%28%D8%A3%D8%B0%D8%A7%D9%86_%D8%A7%D9%84%D8%AD%D8%B1%D9%85_%D8%A7%D9%84%D9%85%D8%AF%D9%86%D9%8A_-_%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D9%86%D8%A9_%D8%A7%D9%84%D9%85%D9%86%D9%88%D8%B1%D8%A9%29.mp3', 'المدينة المنورة 2'],
  'hadrawi': ['https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Faruq_Abdul_Rahman_Hadrawe_-_Al_Haram_Al_Maki_%28%D9%81%D8%A7%D8%B1%D9%88%D9%82_%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B1%D8%AD%D9%85%D9%86_%D8%AD%D8%B6%D8%B1%D8%A7%D9%88%D9%8A_-_%D8%A7%D9%84%D8%AD%D8%B1%D9%85_%D8%A7%D9%84%D9%85%D9%83%D9%8A%29.mp3', 'فاروق حضراوي، مكة'],
  'qazaz': ['https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Najee_Qazaz_-_Al_Aqsa_Jerusalem_%28%D9%86%D8%A7%D8%AC%D9%8A_%D9%82%D8%B2%D8%A7%D8%B2_-_%D8%A7%D9%84%D9%85%D8%B3%D8%AC%D8%AF_%D8%A7%D9%84%D8%A3%D9%82%D8%B5%D9%89_%D8%A7%D9%84%D9%82%D8%AF%D8%B3%29.mp3', 'ناجي قزاز، الأقصى'],
  'turk': ['https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Adhan_Turkey_1_%28%D8%A3%D8%B0%D8%A7%D9%86_%D8%AA%D8%B1%D9%83%D9%8A%D8%A7%29.mp3', 'أذان تركيا'],
  'mustafa': ['https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/Mustafa_Ismail_-_Egypt_%28%D9%85%D8%B5%D8%B7%D9%81%D9%89_%D8%A5%D8%B3%D9%85%D8%A7%D8%B9%D9%8A%D9%84_-_%D9%85%D8%B5%D8%B1%29.mp3', 'مصطفى إسماعيل'],
};
const VOICES = [...Object.entries(LOCAL).filter(([k]) => k !== 'fajr'), ...Object.entries(ONLINE)].map(([k, v]) => [k, v[1]]).concat([['url', 'أذان من رابط خاص']]);
const soundKey = (v) => (LOCAL[v] ? v : 'makkah');
const CITIES = [['قلعة السراغنة', 32.05, -7.41], ['الرباط', 34.02, -6.84], ['الدار البيضاء', 33.57, -7.59], ['فاس', 34.03, -5.0], ['مراكش', 31.63, -7.99], ['طنجة', 35.76, -5.83], ['أكادير', 30.43, -9.6], ['وجدة', 34.68, -1.91], ['مكناس', 33.89, -5.55], ['تطوان', 35.57, -5.37], ['القنيطرة', 34.26, -6.58], ['العيون', 27.15, -13.2], ['مكة المكرمة', 21.42, 39.83], ['المدينة المنورة', 24.47, 39.61]];
const METHODS = [[21, 'المغرب'], [4, 'أم القرى'], [3, 'رابطة العالم']];
const PRAYERS = [['Fajr', 'الفجر', 'partly-sunny-outline'], ['Dhuhr', 'الظهر', 'sunny'], ['Asr', 'العصر', 'sunny-outline'], ['Maghrib', 'المغرب', 'cloudy-night-outline'], ['Isha', 'العشاء', 'moon']];
const today = (d = new Date()) => d.getDate() + '-' + (d.getMonth() + 1) + '-' + d.getFullYear();
const mins = (t) => { const [h, m] = t.split(':'); return +h * 60 + parseInt(m, 10); };

function Pill({ text, on, onPress }) {
  return <Pressable onPress={onPress} style={({ pressed }) => ({ paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, opacity: pressed ? 0.5 : 1, backgroundColor: on ? C.gold : C.card })}><Text style={[S, { color: on ? C.bg : C.text }]}>{text}</Text></Pressable>;
}

const PLACE = { name: 'الرباط', lat: 34.02, lon: -6.84 };

function Face({ r, size = 46 }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: r.color, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="headset" size={size * 0.52} color="#fff" /></View>;
}

const getJson = (u) => fetch(u).then((res) => { if (!res.ok) throw new Error(); return res.json(); });
const path = (u) => String(u).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

let reads = null;
function useAyat(surah, url, time) {
  const [ayahs, setAyahs] = useState(null);
  const [marks, setMarks] = useState(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let live = true;
    setAyahs(null); setMarks(null); setFailed(false);
    (async () => {
      const k = 'ayat:' + surah;
      let list = JSON.parse((await AsyncStorage.getItem(k)) || 'null');
      if (!list) {
        list = (await getJson(`https://api.alquran.cloud/v1/surah/${surah}/quran-uthmani`)).data.ayahs.map((a) => ({ n: a.numberInSurah, text: a.text }));
        AsyncStorage.setItem(k, JSON.stringify(list)).catch(() => {});
      }
      if (live) setAyahs(list);
    })().catch(() => live && setFailed(true));
    (async () => {
      reads ||= getJson('https://mp3quran.net/api/v3/ayat_timing/reads').catch((e) => { reads = null; throw e; });
      const j = await reads;
      const read = (Array.isArray(j) ? j : j.reads).find((x) => path(x.folder_url) === path(url));
      const t = read ? await getJson(`https://mp3quran.net/api/v3/ayat_timing?surah=${surah}&read=${read.id}`) : [];
      if (live) setMarks(Array.isArray(t) ? t : t.ayat_timing || []);
    })().catch(() => live && setMarks([]));
    return () => { live = false; };
  }, [surah, url, retry]);
  const active = (marks || []).reduce((a, m) => (m.start_time <= time * 1000 ? +m.ayah : a), 0);
  return { ayahs, marks, failed, active, again: () => setRetry(retry + 1) };
}

function LiveAyah({ player, live, surah, url, onAll }) {
  const status = useAudioPlayerStatus(player);
  const { ayahs, active, failed, again } = useAyat(surah, url, live ? status.currentTime || 0 : 0);
  const a = ayahs && (ayahs.find((v) => v.n === active) || ayahs[0]);
  return (
    <Pressable onPress={failed ? again : onAll} style={({ pressed }) => ({ marginTop: 12, padding: 16, borderRadius: 26, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, opacity: pressed ? 0.6 : 1 })}>
      <View style={[ROW, { gap: 8 }]}><Ionicons name="book" size={18} color={C.gold} /><Text style={[S, { flex: 1 }]}>سورة {SURAHS[surah - 1]}{a ? ' | ' : ''}{a ? 'الآية ' : ''}{a?.n}</Text><Text style={[S, { color: C.gold }]}>كل الآيات</Text></View>
      <Text numberOfLines={4} style={[T, { fontFamily: FQ, fontSize: 22, lineHeight: 44, textAlign: 'center', writingDirection: 'rtl' }]}>{failed ? 'تعذر جلب الآيات، اضغط لإعادة المحاولة' : a ? a.text : '...'}</Text>
    </Pressable>
  );
}

function Verses({ surah, url, time, playing, onToggle, onSeek, onClose }) {
  const [rep, setRep] = useState(null);
  const count = useRef(0);
  const wait = useRef(false);
  const { ayahs, marks, failed, again, active } = useAyat(surah, url, time);
  const ref = useRef(null);
  const at = (n) => (marks || []).find((m) => +m.ayah === n);
  useEffect(() => {
    if (!rep?.from || !playing) return;
    const a = at(rep.from), b = at(rep.to);
    if (!a || !b) return;
    const over = time * 1000 >= b.end_time - 600;
    if (!over) wait.current = false;
    else if (!wait.current && count.current < rep.times - 1) { wait.current = true; count.current += 1; onSeek(a.start_time / 1000); }
  }, [time]);
  const tap = (n) => {
    const m = at(n);
    if (!m) return;
    if (rep) {
      const next = !rep.from || rep.from !== rep.to || n < rep.from ? { ...rep, from: n, to: n } : { ...rep, to: n };
      count.current = 0; setRep(next);
      if (next.from !== n) return;
    }
    onSeek(m.start_time / 1000);
  };
  useEffect(() => {
    const i = (ayahs || []).findIndex((a) => a.n === active);
    if (i >= 0) ref.current?.scrollToIndex({ index: i, viewPosition: 0.35, animated: true });
  }, [active, ayahs]);
  return (
    <Sheet visible title={tr('سورة') + ' ' + SURAHS[surah - 1]} onClose={onClose}>
      {marks && !marks.length && <Text style={[S, { textAlign: 'center', marginBottom: 8 }]}>تتبع الآيات مع الصوت غير متاح لهذا القارئ حالياً.</Text>}
      {!!marks?.length && <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <Pill text="تكرار للحفظ" on={!!rep} onPress={() => { count.current = 0; setRep(rep ? null : { times: 3 }); }} />
        {rep && [3, 5, 10, 999].map((n) => <Pill key={n} text={n === 999 ? '∞' : n + '×'} on={rep.times === n} onPress={() => { count.current = 0; setRep({ ...rep, times: n }); }} />)}
      </View>}
      {rep && <Text style={[S, { marginBottom: 8, textAlign: 'center' }]}>{rep.from ? 'المقطع: ' + rep.from + ' - ' + rep.to + '. اضغط آية لاحقة لتمديده.' : 'اضغط على آية البداية، ثم على آية النهاية.'}</Text>}
      {failed ? <Option icon="refresh" title="تعذر جلب الآيات" sub="تحقق من الإنترنت ثم أعد المحاولة" onPress={again} />
        : !ayahs ? <ActivityIndicator color={C.gold} /> : (
          <FlatList ref={ref} data={ayahs} keyExtractor={(a) => String(a.n)} initialNumToRender={12} extraData={[active, rep]}
            onScrollToIndexFailed={({ index, averageItemLength }) => { ref.current?.scrollToOffset({ offset: index * averageItemLength }); setTimeout(() => ref.current?.scrollToIndex({ index, viewPosition: 0.35 }), 300); }}
            renderItem={({ item }) => { const on = item.n === active; return (
              <Pressable onPress={() => tap(item.n)} style={{ padding: 16, marginBottom: 8, borderRadius: 20, backgroundColor: on || (rep?.from <= item.n && item.n <= rep?.to) ? C.line : C.card, borderWidth: 1, borderColor: on ? C.gold : 'transparent' }}>
                <Text style={[T, { fontFamily: FQ, fontSize: 25, lineHeight: 52, writingDirection: 'rtl', color: on ? C.gold : C.text }]}>{item.text} ﴿{item.n.toLocaleString('ar-EG')}﴾</Text>
              </Pressable>); }} />
        )}
      <View style={{ alignItems: 'center', paddingTop: 8 }}><Btn label="تشغيل أو إيقاف" size={64} color={C.gold} icon={playing ? 'pause-circle' : 'play-circle'} onPress={onToggle} /></View>
    </Sheet>
  );
}

function SearchBar({ value, onChange, placeholder }) {
  return (
    <View style={[ROW, { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14, marginBottom: 12 }]}>
      <Ionicons name="search" size={20} color={C.gold} />
      <TextInput value={value} onChangeText={onChange} placeholder={tr(placeholder)} placeholderTextColor={C.sub} returnKeyType="search" style={[T, { flex: 1, paddingVertical: 13 }]} />
      {!!value && <Btn label="مسح البحث" icon="close-circle" size={20} color={C.sub} onPress={() => onChange('')} />}
    </View>
  );
}

function Sheet({ visible, title, onClose, children }) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: C.bg, padding: 16, paddingTop: 48 }}>
        <View style={[ROW, { marginBottom: 14 }]}>
          <Text style={[T, { flex: 1, fontFamily: FB, fontSize: 22 }]}>{title}</Text>
          <Btn label="إغلاق" icon="close" size={28} onPress={onClose} />
        </View>
        {children}
      </View>
    </Modal>
  );
}

function Option({ icon, title, sub, on, onPress, end }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [ROW, { padding: 14, marginBottom: 8, borderRadius: 18, backgroundColor: on ? C.line : C.card, borderWidth: 1, borderColor: on ? C.gold : 'transparent' , opacity: pressed ? 0.6 : 1 }]}>
      <Ionicons name={icon} size={22} color={C.gold} />
      <View style={{ flex: 1 }}><Text style={T}>{title}</Text>{!!sub && <Text style={S}>{sub}</Text>}</View>
      {end}
      {on && <Ionicons name="checkmark-circle" size={22} color={C.gold} />}
    </Pressable>
  );
}

const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

function Month({ place, method, onClose }) {
  const [days, setDays] = useState(null);
  const [failed, setFailed] = useState(false);
  const load = () => {
    setFailed(false);
    getMonth(place, method).then((l) => setDays(l.slice(0, 30))).catch(() => setFailed(true));
  };
  useEffect(load, []);
  return (
    <Sheet visible title="مواقيت الأيام القادمة" onClose={onClose}>
      {failed ? <Option icon="refresh" title="تعذر جلب المواقيت. تحقق من الإنترنت." onPress={load} /> : !days ? <ActivityIndicator color={C.gold} /> : (
        <FlatList data={days} keyExtractor={(d) => d.iso} initialNumToRender={6} ListHeaderComponent={<View style={[ROW, { gap: 8, marginBottom: 10, justifyContent: 'center' }]}><Ionicons name="cloud-offline-outline" size={18} color={C.gold} /><Text style={S}>محفوظة فالهاتف وتخدم بلا إنترنت</Text></View>} renderItem={({ item: d }) => {
          const at = new Date(d.iso + 'T12:00:00');
          return (
            <View style={{ padding: 14, marginBottom: 10, borderRadius: 22, backgroundColor: C.card }}>
              <Text style={[T, { fontFamily: FB }]}>{DAYS[at.getDay()]} {at.getDate()}/{at.getMonth() + 1}</Text>
              <Text style={[S, { color: C.gold }]}>{L === 'ar' ? d.ar : d.en}</Text>
              <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', marginTop: 8 }}>
                {PRAYERS.map((p) => <View key={p[0]} style={{ alignItems: 'center' }}><Text style={S}>{p[1]}</Text><Text style={[T, { fontFamily: FB, fontSize: 14 }]}>{d.t[p[0]].slice(0, 5)}</Text></View>)}
              </View>
            </View>
          );
        }} />
      )}
    </Sheet>
  );
}

function Qibla({ place, onClose }) {
  const [heading, setHeading] = useState(null);
  const rad = Math.PI / 180, a = place.lat * rad, d = (39.8262 - place.lon) * rad;
  const bearing = Math.round((Math.atan2(Math.sin(d), Math.cos(a) * Math.tan(21.4225 * rad) - Math.sin(a) * Math.cos(d)) / rad + 360) % 360);
  useEffect(() => {
    let sub, closed = false;
    if (Loc && Platform.OS !== 'web') (async () => {
      if (!(await Loc.requestForegroundPermissionsAsync()).granted) return;
      sub = await Loc.watchHeadingAsync((h) => setHeading(Math.round(h.trueHeading >= 0 ? h.trueHeading : h.magHeading)));
      if (closed) sub.remove();
    })().catch(() => {});
    return () => { closed = true; sub?.remove(); };
  }, []);
  const turn = bearing - (heading || 0);
  const ok = heading !== null && Math.abs(((turn + 540) % 360) - 180) < 5;
  return (
    <Sheet visible title="اتجاه القبلة" onClose={onClose}>
      <View style={{ alignItems: 'center', marginTop: 30 }}>
        <View style={{ width: 260, height: 260, borderRadius: 130, borderWidth: 6, borderColor: ok ? '#2fbf71' : C.line, backgroundColor: C.card, transform: [{ rotate: turn + 'deg' }], alignItems: 'center' }}>
          <Ionicons name="cube" size={44} color={C.gold} style={{ marginTop: 8 }} />
          <Ionicons name="arrow-up" size={110} color={ok ? '#2fbf71' : C.gold} />
        </View>
        <Text style={[T, { textAlign: 'center', fontFamily: FB, fontSize: 30, marginTop: 24 }]}>{bearing}°</Text>
        <Text style={[S, { textAlign: 'center' }]}>{heading === null ? (L === 'ar' ? 'الزاوية من الشمال. البوصلة غير متاحة حالياً.' : L === 'fr' ? 'Angle depuis le nord. Boussole indisponible.' : 'Angle from north. Compass unavailable.') : (L === 'ar' ? 'ضع الهاتف مستوياً وأدره حتى يشير السهم إلى الأعلى.' : L === 'fr' ? 'Tenez le téléphone à plat et tournez jusqu’à ce que la flèche pointe en haut.' : 'Hold the phone flat and turn until the arrow points up.')}</Text>
      </View>
    </Sheet>
  );
}

const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

// prayer times of this month and the next, kept on the phone for offline use
async function getMonth(place, method) {
  const k = 'month:' + [place.lat, place.lon, method].join();
  const from = iso();
  const left = JSON.parse((await AsyncStorage.getItem(k)) || '[]').filter((d) => d.iso >= from);
  if (left.length >= 14 && left[0].iso === from) return left;
  try {
    const n = new Date();
    const res = await Promise.all([0, 1].map((i) => new Date(n.getFullYear(), n.getMonth() + i, 1)).map((d) => getJson(`https://api.aladhan.com/v1/calendar/${d.getFullYear()}/${d.getMonth() + 1}?latitude=${place.lat}&longitude=${place.lon}&method=${method}`)));
    const list = res.flatMap((r) => r.data).map((d) => {
      const h = d.date.hijri;
      return { iso: d.date.gregorian.date.split('-').reverse().join('-'), t: d.timings, ar: h.day + ' ' + h.month.ar + ' ' + h.year, en: h.day + ' ' + h.month.en + ' ' + h.year };
    }).filter((d) => d.iso >= from);
    AsyncStorage.setItem(k, JSON.stringify(list)).catch(() => {});
    return list;
  } catch (e) {
    if (left.length) return left;
    throw e;
  }
}

async function showLive(place, method) {
  if (N && !(await N.requestPermissionsAsync()).granted) return;
  const days = await getMonth(place, method);
  const list = days.flatMap((d) => PRAYERS.map((p) => {
    const hm = d.t[p[0]].slice(0, 5), [h, m] = hm.split(':');
    const clock = String(+h % 12 || 12).padStart(2, '0') + ':' + m + ' ' + (L === 'ar' ? (+h < 12 ? 'ص' : 'م') : (+h < 12 ? 'AM' : 'PM'));
    return { at: new Date(d.iso + 'T' + hm + ':00').getTime(), title: (L === 'ar' ? d.ar : d.en) + '  |  ' + place.name, label: tr(p[1]) + ', ' + clock };
  })).filter((x) => x.at > Date.now());
  Live.show(JSON.stringify(list));
}

let queue = Promise.resolve();
async function adhanChannel(key) {
  await N.setNotificationChannelAsync?.('adhan-' + key, {
    name: 'الأذان: ' + LOCAL[key][1], importance: N.AndroidImportance.HIGH, sound: `adhan_${key}.mp3`,
    audioAttributes: { usage: N.AndroidAudioUsage.ALARM, contentType: N.AndroidAudioContentType.SONIFICATION },
  });
  return 'adhan-' + key;
}
function notify(enabled, place, method, voice, fajr) {
  queue = queue.catch(() => {}).then(async () => {
    await N.cancelAllScheduledNotificationsAsync();
    // ما نمسحوش إشعار الأذان اللي كيتسمع دابا، غير إشعار الصلاة القادمة
    await N.dismissNotificationAsync('next');
    if (!enabled) return;
    await N.setNotificationChannelAsync?.('prayer', { name: 'الصلاة القادمة', importance: N.AndroidImportance.LOW });
    if (!(await N.requestPermissionsAsync()).granted) return say('الإشعارات غير مسموحة', 'فعّلها من إعدادات الهاتف.');
    const normal = await adhanChannel(voice);
    const dawn = fajr ? await adhanChannel('fajr') : normal;
    const days = (await getMonth(place, method)).slice(0, 15);
    const soon = days.flatMap((d) => PRAYERS.map((p) => ({ p, d, date: new Date(d.iso + 'T' + d.t[p[0]].slice(0, 5) + ':00') }))).filter((x) => x.date > new Date()).slice(0, Platform.OS === 'ios' ? 60 : 70);
    if (!soon.length) return;
    if (!Live) {
      const first = soon[0];
      const all = PRAYERS.map((p) => tr(p[1]) + ' ' + first.d.t[p[0]].slice(0, 5)).join('  ·  ');
      await N.scheduleNotificationAsync({ identifier: 'next', content: { title: tr(first.p[1]) + ' ' + first.d.t[first.p[0]].slice(0, 5) + '  |  ' + place.name, body: all, sticky: true, autoDismiss: false }, trigger: Platform.OS === 'android' ? { channelId: 'prayer' } : null });
    }
    for (const x of soon) {
      const isFajr = x.p[0] === 'Fajr' && fajr;
      await N.scheduleNotificationAsync({ content: { title: 'حان وقت صلاة ' + x.p[1], body: x.d.ar + '  |  ' + place.name, sound: `adhan_${isFajr ? 'fajr' : voice}.mp3` }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: x.date, channelId: isFajr ? dawn : normal } });
    }
    const end = new Date(soon[soon.length - 1].date.getTime() + 3600000);
    await N.scheduleNotificationAsync({ content: { title: 'تلاوة', body: 'افتح التطبيق باش يتجدد تنبيه الأذان.' }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: end, channelId: 'prayer' } });
  });
  return queue;
}

async function testAdhan(voice) {
  if (!(await N.requestPermissionsAsync()).granted) return say('الإشعارات غير مسموحة', 'فعّلها من إعدادات الهاتف.');
  const channelId = await adhanChannel(soundKey(voice));
  await N.scheduleNotificationAsync({ content: { title: 'تجربة الأذان', body: 'تلاوة', sound: `adhan_${soundKey(voice)}.mp3`, data: { test: true } }, trigger: { type: N.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 10, channelId } });
  say('تجربة الأذان', 'سد التطبيق دابا، الأذان غادي يتسمع من بعد 10 ثواني.');
}

function Section({ icon, text, sub, children }) {
  return (
    <View style={{ marginTop: 26, marginBottom: 14 }}>
      <View style={[ROW, { gap: 10 }]}>
        <Star size={50} color={C.gold}><View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={icon} size={17} color={C.on} /></View></Star>
        <View style={{ flex: 1 }}>
          <Text style={[T, { fontFamily: FQ, fontSize: 25, lineHeight: 40 }]}>{text}</Text>
          {!!sub && <Text style={[S, { fontSize: 11 }]}>{sub}</Text>}
        </View>
        {children}
      </View>
      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 5, marginTop: 8 }}>
        <View style={{ width: 46, height: 3, borderRadius: 2, backgroundColor: C.gold }} />
        <View style={{ width: 7, height: 7, backgroundColor: C.gold, transform: [{ rotate: '45deg' }] }} />
        <View style={{ flex: 1, height: 1, backgroundColor: C.line }} />
      </View>
    </View>
  );
}

const Tile = ({ icon, title, sub, on, onPress }) => (
  <Pressable onPress={onPress} style={({ pressed }) => ({ flex: 1, minHeight: 100, padding: 10, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.gold : C.card, borderWidth: 1, borderColor: on ? C.gold : C.line, opacity: pressed ? 0.6 : 1 })}>
    <Ionicons name={icon} size={26} color={on ? C.on : C.gold} />
    <Text style={[T, { textAlign: 'center', fontFamily: FB, fontSize: 13, color: on ? C.on : C.text }]}>{title}</Text>
    {!!sub && <Text style={[S, { textAlign: 'center', fontSize: 11, color: on ? C.on : C.sub }]}>{sub}</Text>}
  </Pressable>
);

function Wird({ khatma, save, onClose }) {
  const k = khatma || { days: 30, page: 1, done: 0 };
  const per = Math.ceil(604 / k.days);
  const end = Math.min(604, k.page + per - 1);
  const [page, setPage] = useState(null);
  const [ayahs, setAyahs] = useState(null);
  const [failed, setFailed] = useState(false);
  const load = (p) => {
    setPage(p); setAyahs(null); setFailed(false);
    (async () => {
      let list = JSON.parse((await AsyncStorage.getItem('page:' + p)) || 'null');
      if (!list) {
        list = (await getJson(`https://api.alquran.cloud/v1/page/${p}/quran-uthmani`)).data.ayahs.map((a) => ({ s: a.surah.number, n: a.numberInSurah, text: a.text }));
        AsyncStorage.setItem('page:' + p, JSON.stringify(list)).catch(() => {});
      }
      setAyahs(list);
    })().catch(() => setFailed(true));
  };
  const finish = () => { save(end >= 604 ? { ...k, page: 1, done: (k.done || 0) + 1 } : { ...k, page: end + 1 }); setPage(null); };
  return (
    <Sheet visible title="ورد اليوم والختمة" onClose={page ? () => setPage(null) : onClose}>
      {page ? (
        <ScrollView key={page}>
          <Text style={[S, { textAlign: 'center' }]}>صفحة {page} من 604</Text>
          {failed ? <Option icon="refresh" title="تعذر جلب الآيات" onPress={() => load(page)} /> : !ayahs ? <ActivityIndicator color={C.gold} /> :
            <Text style={[T, { textAlign: 'center', writingDirection: 'rtl', fontFamily: FQ, fontSize: 24, lineHeight: 50 }]}>{ayahs.map((a) => (a.n === 1 ? '\n〔 سورة ' + SURAHS[a.s - 1] + ' 〕\n' : '') + a.text + ' ﴿' + a.n.toLocaleString('ar-EG') + '﴾ ').join('')}</Text>}
          {ayahs && <View style={{ flexDirection: 'row-reverse', gap: 10, marginVertical: 16 }}>
            {page < end ? <Chip grow on icon="arrow-back" text="الصفحة التالية" onPress={() => load(page + 1)} /> : <Chip grow on icon="checkmark-done" text="أتممت ورد اليوم" onPress={finish} />}
          </View>}
        </ScrollView>
      ) : (
        <ScrollView>
          <View style={{ padding: 22, borderRadius: 30, backgroundColor: C.hero }}>
            <Text style={[T, { color: '#fff', textAlign: 'center', fontFamily: FB, fontSize: 46 }]}>{Math.floor(((k.page - 1) / 604) * 100)}%</Text>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: '#ffffff33', flexDirection: 'row-reverse' }}><View style={{ height: 8, borderRadius: 4, backgroundColor: '#fff', width: ((k.page - 1) / 604) * 100 + '%' }} /></View>
            <Text style={[T, { color: '#fff', textAlign: 'center', marginTop: 12 }]}>ورد اليوم: من صفحة {k.page} إلى {end}</Text>
            <Text style={[S, { color: '#ffffffcc', textAlign: 'center' }]}>الختمات المكتملة: {k.done || 0}</Text>
          </View>
          <View style={{ flexDirection: 'row-reverse', gap: 10, marginVertical: 14 }}><Chip grow on icon="book" text="اقرأ الورد" onPress={() => load(k.page)} /><Chip grow icon="checkmark" text="قرأته من المصحف" onPress={finish} /></View>
          <Section icon="calendar" text="مدة الختمة" />
          <View style={{ flexDirection: 'row-reverse', gap: 8 }}>{[10, 15, 30, 60].map((d) => <Tile key={d} icon="time-outline" title={d + ' يوم'} on={k.days === d} onPress={() => save({ ...k, days: d })} />)}</View>
          <View style={{ marginTop: 14 }}><Pill text="بدء ختمة جديدة" onPress={() => Alert.alert('بدء ختمة جديدة؟', '', [{ text: 'إلغاء', style: 'cancel' }, { text: 'نعم', onPress: () => save({ ...k, page: 1 }) }])} /></View>
        </ScrollView>
      )}
    </Sheet>
  );
}

const FIRST = [
  ['سورة الإخلاص والفلق والناس', 3],
  ['اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك علي، وأبوء بذنبي فاغفر لي، فإنه لا يغفر الذنوب إلا أنت', 1],
  ['بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم', 3],
  ['رضيت بالله رباً، وبالإسلام ديناً، وبمحمد صلى الله عليه وسلم نبياً', 3],
  ['سبحان الله وبحمده', 100],
];
const AZKAR = {
  am: [['أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', 1], ['اللهم بك أصبحنا، وبك أمسينا، وبك نحيا، وبك نموت، وإليك النشور', 1], ...FIRST],
  pm: [['أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', 1], ['اللهم بك أمسينا، وبك أصبحنا، وبك نحيا، وبك نموت، وإليك المصير', 1], ['أعوذ بكلمات الله التامات من شر ما خلق', 3], ...FIRST],
};

function Azkar({ onClose }) {
  const [time, setTime] = useState(new Date().getHours() < 14 ? 'am' : 'pm');
  const [done, setDone] = useState(null);
  useEffect(() => { AsyncStorage.getItem('azkar').then((v) => { const a = JSON.parse(v || '{}'); setDone(a.day === iso() ? a.done : {}); }).catch(() => setDone({})); }, []);
  useEffect(() => { if (done) AsyncStorage.setItem('azkar', JSON.stringify({ day: iso(), done })).catch(() => {}); }, [done]);
  if (!done) return null;
  return (
    <Sheet visible title="الأذكار" onClose={onClose}>
      <View style={{ flexDirection: 'row-reverse', gap: 10, marginBottom: 12 }}>
        <Chip grow icon="sunny" text="أذكار الصباح" on={time === 'am'} onPress={() => setTime('am')} />
        <Chip grow icon="moon" text="أذكار المساء" on={time === 'pm'} onPress={() => setTime('pm')} />
      </View>
      <ScrollView>
        {AZKAR[time].map(([text, count]) => { const left = count - (done[time + text] || 0); return (
          <Pressable key={time + text} onPress={() => left && setDone((d) => ({ ...d, [time + text]: (d[time + text] || 0) + 1 }))} style={({ pressed }) => ({ padding: 18, marginBottom: 10, borderRadius: 26, backgroundColor: C.card, borderWidth: 1.5, borderColor: left ? C.line : C.gold, opacity: pressed ? 0.6 : left ? 1 : 0.5 })}>
            <Text style={[T, { textAlign: 'center', fontFamily: FQ, fontSize: 21, lineHeight: 40 }]}>{text}</Text>
            <Text style={[T, { textAlign: 'center', fontFamily: FB, color: C.gold, marginTop: 8 }]}>{left ? left + ' / ' + count : '✓'}</Text>
          </Pressable>); })}
      </ScrollView>
    </Sheet>
  );
}

function Sebha({ total, addTotal, onClose }) {
  const words = ['سبحان الله', 'الحمد لله', 'الله أكبر', 'لا إله إلا الله', 'أستغفر الله'];
  const [word, setWord] = useState(words[0]);
  const [n, setN] = useState(0);
  return (
    <Sheet visible title="السبحة" onClose={onClose}>
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>{words.map((w) => <Pill key={w} text={w} on={w === word} onPress={() => { setWord(w); setN(0); }} />)}</View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Pressable onPress={() => { setN(n + 1); addTotal(); if ((n + 1) % 33 === 0) Vibration.vibrate(150); }} style={({ pressed }) => ({ width: 250, height: 250, borderRadius: 125, borderWidth: 12, borderColor: C.gold, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.96 : 1 }] })}>
          <Text style={[T, { textAlign: 'center', fontFamily: FB, fontSize: 64 }]}>{n}</Text>
          <Text style={[T, { textAlign: 'center', fontFamily: FQ, fontSize: 24, color: C.gold }]}>{word}</Text>
        </Pressable>
        <Text style={[S, { textAlign: 'center', marginVertical: 14 }]}>المجموع: {total || 0}</Text>
        <Chip icon="refresh" text="تصفير العداد" onPress={() => setN(0)} />
      </View>
    </Sheet>
  );
}

const ReciterGroup = React.memo(function ReciterGroup({ group, open, current, homeKey, api }) {
  const home = homeKey.split(',');
  const picked = group.items.some((m) => m.id === current);
  const one = group.items.length === 1 ? group.items[0] : null;
  return (
    <View style={{ marginBottom: 10, borderRadius: 26, backgroundColor: C.card, borderWidth: 1.5, borderColor: picked ? C.gold : C.line, overflow: 'hidden' }}>
      <Pressable onPress={() => (one ? api.current.onPick(one) : api.current.expand(group.id))} style={({ pressed }) => [ROW, { padding: 12, opacity: pressed ? 0.6 : 1 }]}>
        <View style={{ width: 54, height: 54, borderRadius: 20, backgroundColor: group.color, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          <View style={{ position: 'absolute', width: 46, height: 46, borderRadius: 23, top: -16, right: -12, backgroundColor: '#ffffff26' }} />
          <Text style={[T, { color: '#fff', textAlign: 'center', fontFamily: FQ, fontSize: 25 }]}>{group.name.trim().charAt(0)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[T, { fontFamily: FB, fontSize: 15 }]}>{group.name}</Text>
          <Text numberOfLines={1} style={[S, { fontSize: 11 }]}>{one ? one.kind : group.items.length + ' روايات'}</Text>
        </View>
        {one ? <Btn label="إضافة أو إزالة من الرئيسية" size={30} color={C.gold} icon={home.includes(one.id) ? 'heart-circle' : 'add-circle-outline'} onPress={() => api.current.onToggle(one)} />
          : <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={22} color={C.sub} />}
      </Pressable>
      {open && !one && group.items.map((m) => (
        <Pressable key={m.id} onPress={() => api.current.onPick(m)} style={({ pressed }) => [ROW, { marginHorizontal: 10, marginBottom: 8, paddingVertical: 11, paddingHorizontal: 12, borderRadius: 18, backgroundColor: C.bg, opacity: pressed ? 0.6 : 1 }]}>
          <Ionicons name={m.id === current ? 'radio-button-on' : 'play-circle'} size={22} color={C.gold} />
          <Text style={[T, { flex: 1, fontSize: 12 }]}>{m.kind}</Text>
          <Btn label="إضافة أو إزالة من الرئيسية" size={26} color={C.gold} icon={home.includes(m.id) ? 'heart-circle' : 'add-circle-outline'} onPress={() => api.current.onToggle(m)} />
        </Pressable>
      ))}
    </View>
  );
});

function Segment({ items, value, onChange }) {
  return (
    <View style={{ flexDirection: 'row-reverse', backgroundColor: C.card, borderRadius: 24, padding: 5, borderWidth: 1, borderColor: C.line, marginBottom: 12 }}>
      {items.map(([id, name, icon]) => { const on = id === value; return (
        <Pressable key={id} onPress={() => onChange(id)} style={[ROW, { flex: 1, justifyContent: 'center', gap: 6, minHeight: 42, borderRadius: 19, backgroundColor: on ? C.gold : 'transparent' }]}>
          {!!icon && <Ionicons name={icon} size={16} color={on ? C.on : C.gold} />}
          <Text style={[T, { fontFamily: FB, fontSize: 13, color: on ? C.on : C.text }]}>{name}</Text>
        </Pressable>); })}
    </View>
  );
}

function Adhan({ data, setData, quran }) {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [now, setNow] = useState(new Date());
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const played = useRef('');
  const [sheet, setSheet] = useState(null);
  const [cityQ, setCityQ] = useState('');
  const [preview, setPreview] = useState(null);
  const { place = PLACE, method = 21, voice = 'makkah', adhanOn = true, times } = data;
  const day = today(now);
  const key = ['v2', day, place.lat, place.lon, method].join('|');
  const t = times && times.key === key ? times.t : null;
  const sound = (v) => {
    if (v === 'url' && !data.adhanUrl) return;
    setPreview(v); quran.pause();
    player.replace(LOCAL[v] ? LOCAL[v][0] : { uri: v === 'url' ? data.adhanUrl : (ONLINE[v] || ONLINE.a1)[0] });
    player.play();
  };

  useEffect(() => { const id = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(id); }, []);
  useEffect(() => {
    if (t) return;
    setError('');
    getMonth(place, method)
      .then(([d0]) => { if (d0.iso !== iso()) throw new Error(); setData((d) => ({ ...d, times: { key, t: d0.t, hijri: d0.ar } })); })
      .catch(() => setError('تعذر جلب المواقيت. تحقق من الإنترنت.'));
  }, [key, retry]);

  const minute = now.getHours() * 60 + now.getMinutes();
  useEffect(() => {
    if (!t || !adhanOn) return;
    const p = PRAYERS.find((x) => mins(t[x[0]]) === minute);
    if (!p || played.current === day + p[0]) return;
    played.current = day + p[0];
    // التطبيق فالخلفية: الإشعار هو اللي كيأذن، باش ما يتسمعش مرتين
    if (data.notif && N && AppState.currentState !== 'active') return;
    sound(p[0] === 'Fajr' && data.fajr !== false ? 'fajr' : voice);
  }, [minute, t, adhanOn]);

  const locate = async () => {
    try {
      const perm = await Loc.requestForegroundPermissionsAsync();
      if (!perm.granted) return say('الموقع غير مسموح', 'اسمح بالوصول إلى الموقع أو اختر مدينتك من القائمة.');
      const { coords } = await Loc.getCurrentPositionAsync({});
      let name = 'موقعي الحالي';
      try { const [a] = await Loc.reverseGeocodeAsync(coords); name = a?.city || a?.subregion || name; } catch (e) {}
      setSheet(null);
      setData((d) => ({ ...d, place: { gps: true, name, lat: +coords.latitude.toFixed(2), lon: +coords.longitude.toFixed(2) } }));
    } catch (e) { say('تعذر تحديد الموقع', 'اختر مدينتك من القائمة.'); }
  };
  const next = t && (PRAYERS.find((p) => mins(t[p[0]]) > minute) || PRAYERS[0]);
  const left = next ? (mins(t[next[0]]) - minute + 1440) % 1440 : 0;
  const ni = next ? PRAYERS.indexOf(next) : -1;
  useEffect(() => {
    if (N && t) notify(data.notif, place, method, soundKey(voice), data.fajr !== false).catch(() => say('تعذر تفعيل الإشعار', 'قد تحتاج إلى نسخة APK بدل Expo Go.'));
  }, [data.notif, t, ni, place.name, data.lang, voice, data.fajr]);
  useEffect(() => {
    if (!Live) return;
    if (data.live === false) Live.hide();
    else if (t) showLive(place, method).catch(() => {});
  }, [data.live, t, place.name, data.lang]);
  const label = (x) => <Text style={[T, { fontFamily: FB, marginTop: 20, marginBottom: 10 }]}>{x}</Text>;
  const wrap = { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
      <View style={{ borderRadius: 32, padding: 22, backgroundColor: C.hero, alignItems: 'center', overflow: 'hidden', elevation: 6 }}>
        <Ionicons name="moon" size={150} color="#ffffff10" style={{ position: 'absolute', left: -20, top: -20 }} />
        <Text style={[S, { color: '#ffffffcc' }]}>{t ? times.hijri + '  |  ' : ''}{place.name}</Text>
        <Text style={[T, { fontFamily: FQ, fontSize: 40, color: '#fff' }]}>{next ? next[1] : '...'}</Text>
        <Text style={[T, { fontFamily: FB, fontSize: 52, color: '#fff' }]}>{next ? t[next[0]].slice(0, 5) : '--:--'}</Text>
        {next && <View style={{ backgroundColor: '#ffffff22', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6 }}><Text style={[S, { color: '#fff' }]}>بعد {Math.floor(left / 60)} س و{left % 60} د</Text></View>}
      </View>
      {!!error && <Pressable onPress={() => setRetry(retry + 1)}><Text style={[S, { textAlign: 'center', marginTop: 12 }]}>{error} اضغط لإعادة المحاولة.</Text></Pressable>}
      {t && <View style={{ marginTop: 14, padding: 6, borderRadius: 24, backgroundColor: C.card }}>
        {PRAYERS.map((p) => { const on = p === next, c = on ? C.on : C.text; return (
          <View key={p[0]} style={[ROW, { padding: 13, borderRadius: 18, backgroundColor: on ? C.gold : 'transparent' }]}>
            <Ionicons name={p[2]} size={22} color={on ? C.on : C.gold} /><Text style={[T, { flex: 1, color: c }]}>{p[1]}</Text><Text style={[T, { fontFamily: FB, fontSize: 17, color: c }]}>{t[p[0]].slice(0, 5)}</Text>
          </View>); })}
      </View>}
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10, marginTop: 14 }}>
        {[['calendar', 'مواقيت الأيام القادمة', '30', 'month'], ['compass', 'اتجاه القبلة', '', 'qibla'], ['location', 'الموقع المختار', place.name, 'city'], ['volume-high', 'صوت الأذان', (VOICES.find((v) => v[0] === voice) || VOICES[0])[1], 'voice']].map(([icon, name, info, id]) => (
          <Pressable key={id} onPress={() => setSheet(id)} style={({ pressed }) => ({ width: '48.5%', minHeight: 112, padding: 14, borderRadius: 24, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
            <Ionicons name={icon} size={28} color={C.gold} />
            <Text style={[T, { textAlign: 'center', fontFamily: FB, fontSize: 13 }]}>{name}</Text>
            {!!info && <Text numberOfLines={1} style={[S, { textAlign: 'center', fontSize: 11 }]}>{info}</Text>}
          </Pressable>
        ))}
      </View>
      {status.playing && <View style={{ alignItems: 'center', marginTop: 12 }}><Pill text="إيقاف الصوت" on onPress={() => player.pause()} /></View>}
      {sheet === 'month' && <Month place={place} method={method} onClose={() => setSheet(null)} />}
      {sheet === 'qibla' && <Qibla place={place} onClose={() => setSheet(null)} />}

      <Sheet visible={sheet === 'city'} title="اختر الموقع" onClose={() => setSheet(null)}>
        <SearchBar value={cityQ} onChange={setCityQ} placeholder="ابحث عن مدينة" />
        <ScrollView keyboardShouldPersistTaps="handled">
          {Loc && <Option icon="navigate" title="استعمال موقعي الحالي" on={!!place.gps} onPress={locate} />}
          {CITIES.filter(([n]) => norm(n).includes(norm(cityQ))).map(([name, lat, lon]) => <Option key={name} icon="location-outline" title={name} on={!place.gps && place.name === name} onPress={() => { setData((d) => ({ ...d, place: { name, lat, lon } })); setSheet(null); }} />)}
        </ScrollView>
      </Sheet>
      <Sheet visible={sheet === 'voice'} title="اختر الأذان" onClose={() => { player.pause(); setSheet(null); }}>
        <ScrollView>
          <SearchBar value={data.adhanUrl || ''} onChange={(u) => setData((d) => ({ ...d, adhanUrl: u.trim() }))} placeholder="رابط mp3 لأذان آخر (https://...)" />
          {VOICES.map(([id, n]) => {
            const playing = status.playing && preview === id;
            return <Option key={id} icon={LOCAL[id] ? 'notifications' : 'cloud-outline'} title={n} sub={LOCAL[id] ? 'يخدم والتطبيق مسدود' : 'داخل التطبيق، بالإنترنت'} on={voice === id} onPress={() => setData((d) => ({ ...d, voice: id }))}
              end={<Btn label="استماع" icon={playing ? 'pause-circle' : 'play-circle'} size={34} color={C.gold} onPress={() => (playing ? player.pause() : sound(id))} />} />;
          })}
        </ScrollView>
      </Sheet>
    </ScrollView>
  );
}

const RIWAYAT = ['الكل', 'حفص', 'ورش', 'قالون', 'الدوري', 'البزي', 'شعبة', 'خلف', 'السوسي'];
function Reciters({ visible, current, home, onToggle, onClose, onPick }) {
  const [all, setAll] = useState(null);
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('');
  const [mine, setMine] = useState('all');
  const [openId, setOpenId] = useState(null);
  const [failed, setFailed] = useState(false);
  const load = async () => {
    setFailed(false); setAll(null);
    const saved = await AsyncStorage.getItem('reciters:ar').catch(() => null);
    if (saved) setAll(JSON.parse(saved));
    try {
      const j = await getJson('https://mp3quran.net/api/v3/reciters?language=ar');
      const list = j.reciters.flatMap((x) => x.moshaf.filter((m) => m.surah_total === 114).map((m) => ({ id: 'm' + m.id, name: x.name, kind: m.name, url: m.server, color: COLORS[m.id % COLORS.length] })));
      setAll(list);
      AsyncStorage.setItem('reciters:ar', JSON.stringify(list)).catch(() => {});
    } catch (e) { if (!saved) setFailed(true); }
  };
  useEffect(() => { if (visible && !all) load(); }, [visible]);
  const api = useRef({});
  api.current = { onPick, onToggle, expand: (id) => setOpenId((o) => (o === id ? null : id)) };
  const homeKey = home.join();
  const shown = useMemo(() => (all || []).filter((x) => (mine === 'all' || home.includes(x.id)) && norm(x.name + ' ' + x.kind).includes(norm(q)) && norm(x.kind).includes(norm(kind))).sort((a, b) => a.name.localeCompare(b.name, 'ar')), [all, q, kind, mine, mine === 'all' ? '' : homeKey]);
  const groups = useMemo(() => Object.values(shown.reduce((o, x) => { (o[x.name] ||= { id: x.name, name: x.name, color: x.color, items: [] }).items.push(x); return o; }, {})), [shown]);
  return (
    <Sheet visible={visible} title="القرّاء والروايات" onClose={onClose}>
      <SearchBar value={q} onChange={setQ} placeholder="اسم القارئ أو الرواية" />
      <Segment value={mine} onChange={setMine} items={[['all', 'كل القرّاء', 'people'], ['mine', 'ديالي', 'heart']]} />
      <View style={{ marginBottom: 10 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row-reverse', flexGrow: 1, gap: 8 }}>
          {RIWAYAT.map((n) => <Pill key={n} text={n} on={(kind || 'الكل') === n} onPress={() => setKind(n === 'الكل' ? '' : n)} />)}
        </ScrollView>
      </View>
      {failed ? <Option icon="refresh" title="تعذر جلب القرّاء" sub="تحقق من الإنترنت ثم اضغط لإعادة المحاولة" onPress={load} />
        : !all ? <ActivityIndicator color={C.gold} /> : (
          <FlatList data={groups} keyExtractor={(g) => g.id} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} initialNumToRender={8} windowSize={5} extraData={[openId, current, homeKey]}
            ListHeaderComponent={<Text style={[S, { marginBottom: 8 }]}>عدد النتائج: {groups.length}</Text>}
            ListEmptyComponent={<Text style={[S, { textAlign: 'center', marginTop: 30 }]}>لا توجد نتيجة. جرّب اسماً آخر أو اختر «الكل».</Text>}
            renderItem={({ item }) => <ReciterGroup group={item} open={openId === item.id} current={current} homeKey={homeKey} theme={C} api={api} />} />
        )}
    </Sheet>
  );
}

function Settings({ data, set, onClose }) {
  const dark = data.dark !== false;
  const accent = data.accent || 0;
  const card = { padding: 14, borderRadius: 28, backgroundColor: C.card, borderWidth: 1, borderColor: C.line };
  const head = (icon, text) => (
    <View style={[ROW, { gap: 8, marginTop: 22, marginBottom: 10 }]}><Ionicons name={icon} size={18} color={C.gold} /><Text style={[T, { fontFamily: FB, fontSize: 16 }]}>{text}</Text></View>
  );
  const toggle = (icon, color, name, sub, value, pick) => (
    <View style={[ROW, { paddingVertical: 8 }]}>
      <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={icon} size={20} color="#fff" /></View>
      <View style={{ flex: 1 }}><Text style={[T, { fontSize: 14 }]}>{name}</Text><Text style={[S, { fontSize: 11 }]}>{sub}</Text></View>
      <Switch value={value} onValueChange={pick} trackColor={{ true: C.gold, false: C.line }} thumbColor="#fff" />
    </View>
  );
  return (
    <Sheet visible title="الإعدادات" onClose={onClose}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        <View style={{ padding: 24, borderRadius: 34, backgroundColor: C.hero, alignItems: 'center', overflow: 'hidden' }}>
          <View style={{ position: 'absolute', width: 170, height: 170, borderRadius: 85, top: -80, left: -40, backgroundColor: '#ffffff14' }} />
          <View style={{ position: 'absolute', width: 120, height: 120, borderRadius: 60, bottom: -60, right: -20, backgroundColor: '#ffffff14' }} />
          <Text style={{ fontFamily: FQ, fontSize: 28, color: '#fff', textAlign: 'center' }}>بسم الله الرحمن الرحيم</Text>
          <Text style={{ fontFamily: F, fontSize: 12, color: '#ffffffcc', marginTop: 6 }}>تلاوة</Text>
        </View>

        {head('contrast', 'المظهر')}
        <View style={{ flexDirection: 'row-reverse', gap: 10 }}>
          {[[true, 'ليلي', DARK, 'moon'], [false, 'نهاري', LIGHT, 'sunny']].map(([v, name, p, icon]) => (
            <Pressable key={name} onPress={() => set({ dark: v })} style={{ flex: 1, padding: 10, borderRadius: 26, backgroundColor: p.bg, borderWidth: 2.5, borderColor: dark === v ? C.gold : C.line }}>
              <View style={{ height: 22, borderRadius: 9, backgroundColor: p.hero }} />
              <View style={{ height: 9, borderRadius: 5, backgroundColor: p.card, marginTop: 6 }} />
              <View style={{ height: 9, width: '65%', alignSelf: 'flex-end', borderRadius: 5, backgroundColor: p.card, marginTop: 5 }} />
              <View style={[ROW, { justifyContent: 'center', gap: 6, marginTop: 8 }]}><Ionicons name={icon} size={15} color={p.text} /><Text style={[T, { color: p.text, fontSize: 13 }]}>{name}</Text></View>
            </Pressable>
          ))}
        </View>
        <View style={[card, { flexDirection: 'row-reverse', justifyContent: 'space-around', marginTop: 10 }]}>
          {ACCENTS.map(([n, dk, lt], i) => (
            <Pressable key={n} accessibilityLabel={n} onPress={() => set({ accent: i })} style={{ alignItems: 'center' }}>
              <View style={{ width: 46, height: 46, borderRadius: 23, padding: 3, borderWidth: 2.5, borderColor: accent === i ? C.text : 'transparent' }}>
                <View style={{ flex: 1, borderRadius: 20, backgroundColor: dark ? dk : lt, alignItems: 'center', justifyContent: 'center' }}>{accent === i && <Ionicons name="checkmark" size={18} color={C.on} />}</View>
              </View>
              <Text style={[S, { fontSize: 10 }]}>{n}</Text>
            </Pressable>
          ))}
        </View>

        {head('text', 'نوع الخط')}
        <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 }}>
          {FONTS.map(([id, n, font]) => { const on = (data.font || 'tajawal') === id; return (
            <Pressable key={id} onPress={() => set({ font: id })} style={{ width: '31.5%', height: 98, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.gold : C.card, borderWidth: 1, borderColor: on ? C.gold : C.line }}>
              <Text style={{ fontFamily: font, fontSize: 26, color: on ? C.on : C.text }}>أبجد</Text>
              <Text style={[S, { fontSize: 11, color: on ? C.on : C.sub }]}>{n}</Text>
            </Pressable>); })}
        </View>

        {head('globe', 'اللغة')}
        <Segment value={data.lang || 'ar'} onChange={(lang) => set({ lang })} items={[['ar', 'العربية'], ['fr', 'Français'], ['en', 'English']]} />

        {head('notifications', 'الأذان')}
        <View style={card}>
          {toggle('volume-high', '#2e8b6d', 'الأذان', 'يُرفع عند دخول الوقت والتطبيق مفتوح', data.adhanOn !== false, (v) => set({ adhanOn: v }))}
          {Live && toggle('timer', '#1a6cf0', 'إشعار العدّ التنازلي', 'الوقت المتبقي للصلاة القادمة', data.live !== false, (v) => set({ live: v }))}
          {N && toggle('alarm', '#c0743a', 'تنبيه الأذان والتطبيق مسدود', 'مجدول لمدة 14 يوم', !!data.notif, (v) => set({ notif: v }))}
          {toggle('partly-sunny', '#5a55b5', 'أذان خاص بالفجر', 'الصلاة خير من النوم', data.fajr !== false, (v) => set({ fajr: v }))}
          {N && <View style={{ marginTop: 8 }}><Chip icon="play" text="جرب إشعار الأذان" onPress={() => testAdhan(data.voice || 'makkah').catch(() => say('تعذر تفعيل الإشعار', 'قد تحتاج إلى نسخة APK بدل Expo Go.'))} /></View>}
        </View>

        {head('calculator', 'طريقة الحساب')}
        {METHODS.map(([id, n]) => <Option key={id} icon="compass-outline" title={n} on={(data.method || 21) === id} onPress={() => set({ method: id })} />)}
      </ScrollView>
    </Sheet>
  );
}

function NextPrayer({ data, onPress }) {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(id); }, []);
  const t = data.times?.t;
  const next = t && (PRAYERS.find((p) => mins(t[p[0]]) > now.getHours() * 60 + now.getMinutes()) || PRAYERS[0]);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [ROW, { padding: 20, borderRadius: 28, backgroundColor: C.hero, elevation: 5, opacity: pressed ? 0.7 : 1 }]}>
      <Ionicons name={next ? next[2] : 'time-outline'} size={40} color="#fff" />
      <View style={{ flex: 1 }}><Text style={[S, { color: '#ffffffbb' }]}>الصلاة القادمة، {(data.place || PLACE).name}</Text><Text style={[T, { color: '#fff', fontFamily: FQ, fontSize: 28 }]}>{next ? next[1] : '...'}</Text></View>
      <Text style={[T, { color: '#fff', fontFamily: FB, fontSize: 30 }]}>{next ? t[next[0]].slice(0, 5) : '--:--'}</Text>
    </Pressable>
  );
}

const SurahRow = React.memo(function SurahRow({ k, on, liked, saved, busy, api }) {
  const i = info(k);
  return (
    <Pressable onPress={() => api.current.play(k)} style={({ pressed }) => [ROW, { padding: 12, marginBottom: 8, borderRadius: 20, backgroundColor: on ? C.line : C.card, borderWidth: 1, borderColor: on ? C.gold : 'transparent', opacity: pressed ? 0.6 : 1 }]}>
      <View style={{ width: 46, height: 46, borderRadius: 16, backgroundColor: on ? C.gold : C.line, alignItems: 'center', justifyContent: 'center' }}><Text style={[T, { textAlign: 'center', fontFamily: FB, color: on ? C.on : C.gold }]}>{i.n}</Text></View>
      <View style={{ flex: 1 }}><Text style={[T, { fontFamily: FQ, fontSize: 21, color: on ? C.gold : C.text }]}>{i.name}</Text><Text style={S}>{AYAT[i.n - 1]} آية، {i.r.name}</Text></View>
      <Btn label="المفضلة" size={22} icon={liked ? 'heart' : 'heart-outline'} color={liked ? C.gold : C.sub} onPress={() => api.current.fav(k)} />
      {busy ? <ActivityIndicator color={C.gold} /> : <Btn label="تحميل" size={22} icon={saved ? 'checkmark-circle' : 'cloud-download-outline'} color={saved ? C.gold : C.sub} onPress={() => api.current.download(k)} />}
    </Pressable>
  );
});

function Chip({ icon, text, on, grow, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [ROW, { flex: grow ? 1 : undefined, justifyContent: 'center', gap: 8, minHeight: 46, paddingHorizontal: 16, borderRadius: 23, backgroundColor: on ? C.gold : C.card, borderWidth: 1, borderColor: C.gold, opacity: pressed ? 0.6 : 1 }]}>
      <Ionicons name={icon} size={18} color={on ? C.on : C.gold} /><Text style={[T, { fontSize: 13, color: on ? C.on : C.gold }]}>{text}</Text>
    </Pressable>
  );
}

// زخرفة دائرية كتدور مع التلاوة، واسم السورة ثابت فالوسط
function Disc({ playing, n, name }) {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!playing) return;
    spin.setValue(0);
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 24000, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [playing]);
  return (
    <View style={{ width: 230, height: 230, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ position: 'absolute', transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
        <Star size={228} color="#ffffff66"><Star size={190} color="#ffffff33" /></Star>
      </Animated.View>
      <View style={{ width: 154, height: 154, borderRadius: 77, backgroundColor: '#00000038', borderWidth: 2, borderColor: '#ffffff88', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#ffffffcc', fontFamily: F, fontSize: 13 }}>{n}</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: '#fff', fontFamily: FQ, fontSize: 30, paddingHorizontal: 10 }}>{name}</Text>
      </View>
    </View>
  );
}

function Btn({ icon, size = 24, color = C.text, onPress, label }) {
  return <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}><Ionicons name={icon} size={size} color={color} /></Pressable>;
}

function Star({ size, color, children }) {
  const q = { position: 'absolute', width: size * 0.72, height: size * 0.72, borderWidth: 1.5, borderColor: color, borderRadius: size * 0.08 };
  return <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}><View style={q} /><View style={[q, { transform: [{ rotate: '45deg' }] }]} />{children}</View>;
}

function Seek({ time, total, onSeek }) {
  const w = useRef(1);
  const [drag, setDrag] = useState(null);
  const at = (e) => Math.max(0, Math.min(1, 1 - e.nativeEvent.locationX / w.current));
  const p = drag ?? (total ? Math.min(1, time / total) : 0);
  return (
    <View>
      <View onLayout={(e) => (w.current = e.nativeEvent.layout.width)} onStartShouldSetResponder={() => true} onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => setDrag(at(e))} onResponderMove={(e) => setDrag(at(e))} onResponderRelease={(e) => { onSeek(at(e) * total); setDrag(null); }} style={{ paddingVertical: 16 }}>
        <View pointerEvents="none" style={{ height: 6, borderRadius: 3, backgroundColor: C.line, direction: 'ltr' }}>
          <View style={{ position: 'absolute', right: 0, height: 6, borderRadius: 3, backgroundColor: C.gold, width: `${p * 100}%` }} />
          <View style={{ position: 'absolute', top: -5, right: `${p * 100}%`, marginRight: -8, width: 16, height: 16, borderRadius: 8, backgroundColor: C.text }} />
        </View>
      </View>
      <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}><Text style={S}>{fmt(p * total)}</Text><Text style={S}>{fmt(total)}</Text></View>
    </View>
  );
}

function Main() {
  const { width } = useWindowDimensions();
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);
  const [reciter, setReciter] = useState('afs');
  const [track, setTrack] = useState(null);
  const [open, setOpen] = useState(false);
  const [picker, setPicker] = useState(false);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('favs');
  const [libRec, setLibRec] = useState('');
  const [later, setLater] = useState(false);
  useEffect(() => { const id = setTimeout(() => setLater(true), 700); return () => clearTimeout(id); }, []);
  const [data, setData] = useState({ favs: [], downs: [], last: null, repeat: false, pos: 0 });
  const [busy, setBusy] = useState([]);
  const [ready, setReady] = useState(false);
  const [sleep, setSleep] = useState({ m: 0, at: 0 });
  const resumeAt = useRef(0);
  const [more, setMore] = useState(false);
  const [edit, setEdit] = useState(false);
  const [settings, setSettings] = useState(false);
  const [tool, setTool] = useState(null);
  const set = (v) => React.startTransition(() => setData((d) => ({ ...d, ...v })));
  const [verses, setVerses] = useState(false);
  applyTheme(data.dark, data.accent, data.lang, data.font);
  const homeIds = data.home || BASE;
  const toggleHome = (r) => {
    addReciters([r]);
    React.startTransition(() => setData((d) => {
      const h = d.home || homeIds, has = h.includes(r.id);
      return { ...d, home: has ? h.filter((v) => v !== r.id) : [...h, r.id], extra: [...(d.extra || []).filter((y) => y.id !== r.id), r] };
    }));
  };
  const scroller = useRef(null);
  const x = useRef(new Animated.Value(width * HOME)).current;

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
    AsyncStorage.getItem('tilawah').then((v) => {
      if (v) { const d = JSON.parse(v); addReciters(d.extra || []); setData((o) => ({ ...o, ...d })); if (d.last) setReciter(d.last.split(':')[0]); }
      setReady(true);
    }).catch(() => say('تعذر قراءة بياناتك', 'أغلق التطبيق وافتحه من جديد.'));
  }, []);
  useEffect(() => { if (ready) AsyncStorage.setItem('tilawah', JSON.stringify(data)); }, [data, ready]);
  useEffect(() => {
    if (!status.isLoaded) return;
    if (resumeAt.current) { player.seekTo(resumeAt.current); resumeAt.current = 0; }
  }, [status.isLoaded, track]);
  const tick = Math.floor((status.currentTime || 0) / 5);
  useEffect(() => { if (track && tick > 0 && !resumeAt.current) setData((d) => ({ ...d, pos: tick * 5 })); }, [tick]);
  useEffect(() => { if (sleep.at && Date.now() >= sleep.at) { player.pause(); setSleep({ m: 0, at: 0 }); } }, [status.currentTime]);

  const play = (k, from = 0) => {
    const i = info(k);
    let uri = urlOf(k);
    if (FS && data.downs.includes(k) && localFile(k).exists) uri = localFile(k).uri;
    resumeAt.current = from;
    player.replace({ uri });
    player.play();
    if (Platform.OS !== 'web') try { player.setActiveForLockScreen(true, { title: 'سورة ' + i.name, artist: i.r.name }, { showSeekForward: true, showSeekBackward: true }); } catch (e) {}
    setTrack(k);
    setData((d) => ({ ...d, last: k, pos: from }));
  };
  const playlist = useRef([]);
  const playAll = (list) => { playlist.current = list; play(list[0]); };
  const step = (by) => { const q = playlist.current, i = q.indexOf(track); if (i >= 0) { if (q[i + by]) play(q[i + by]); return; } const [r, n] = track.split(':'); const m = +n + by; if (m >= 1 && m <= 114) play(r + ':' + m); };
  useEffect(() => {
    if (!status.didJustFinish) return;
    if (data.repeat) player.seekTo(0).then(() => player.play()); else step(1);
  }, [status.didJustFinish]);
  const toggle = () => (status.playing ? player.pause() : player.play());
  const fav = (k) => setData((d) => ({ ...d, favs: d.favs.includes(k) ? d.favs.filter((v) => v !== k) : [...d.favs, k] }));

  const download = async (k) => {
    if (!FS) return say('التحميل غير متاح هنا', 'افتح التطبيق على هاتفك لتحميل السور.');
    if (busy.includes(k)) return;
    if (data.downs.includes(k)) {
      return say('حذف التحميل؟', 'سورة ' + info(k).name, [{ text: 'إلغاء', style: 'cancel' }, { text: 'حذف', style: 'destructive', onPress: () => {
        const f = localFile(k); if (f.exists) f.delete();
        setData((d) => ({ ...d, downs: d.downs.filter((v) => v !== k) }));
      } }]);
    }
    setBusy((b) => [...b, k]);
    try {
      await FS.File.downloadFileAsync(urlOf(k), localFile(k), { idempotent: true });
      setData((d) => ({ ...d, downs: [...d.downs, k] }));
    } catch (e) {
      const f = localFile(k); if (f.exists) f.delete();
      say('لم يكتمل التحميل', 'تحقق من الإنترنت ومساحة الهاتف ثم أعد المحاولة.');
    } finally { setBusy((b) => b.filter((v) => v !== k)); }
  };
  const api = useRef({});
  api.current = { play, fav, download };
  const row = ({ item: k }) => <SurahRow k={k} on={k === track} liked={data.favs.includes(k)} saved={data.downs.includes(k)} busy={busy.includes(k)} theme={C} api={api} />;
  const all = SURAHS.map((_, i) => reciter + ':' + (i + 1));
  const found = all.filter((k) => norm(info(k).name).includes(norm(query)) || String(info(k).n) === norm(query));
  const last = data.last && info(data.last);

  const go = (i) => scroller.current?.scrollTo({ x: width * i, animated: true });

  const vKey = track || data.last || reciter + ':1';
  const vk = info(vKey);

  const homeHead = (
    <View>
      <View style={{ marginTop: 12 }}><SearchBar value={query} onChange={setQuery} placeholder="اسم السورة أو رقمها" /></View>
      {query ? <Text style={[S, { marginBottom: 8 }]}>عدد النتائج: {found.length}، بصوت {rec(reciter).name}</Text> : <>
      <NextPrayer data={data} onPress={() => go(0)} />
      <LiveAyah player={player} live={!!track} surah={vk.n} url={vk.r.url} onAll={() => setVerses('home')} />
      {last && !track && (
        <Pressable onPress={() => play(data.last, data.pos)} style={[ROW, { marginTop: 12, padding: 18, borderRadius: 22, backgroundColor: last.r.color }]}>
          <View style={{ flex: 1 }}><Text style={[S, { color: '#ffffffcc' }]}>متابعة الاستماع من {fmt(data.pos)}</Text><Text style={[T, { color: '#fff', fontFamily: FQ, fontSize: 28 }]}>سورة {last.name}</Text></View>
          <Ionicons name="play-circle" size={52} color="#fff" />
        </Pressable>
      )}
      <View style={{ flexDirection: 'row-reverse', gap: 8, marginTop: 14 }}>
        <Tile icon="book" title="الورد اليومي" sub={Math.floor((((data.khatma?.page || 1) - 1) / 604) * 100) + '%'} onPress={() => setTool('wird')} />
        <Tile icon="partly-sunny" title="الأذكار" onPress={() => setTool('azkar')} />
        <Tile icon="ellipse-outline" title="السبحة" onPress={() => setTool('sebha')} />
      </View>
      <Section icon="mic" text="القرّاء" sub="اختر الصوت اللي بغيتي تسمع">
        <Chip icon={edit ? 'checkmark' : 'create-outline'} text={edit ? 'تم' : 'تعديل'} on={edit} onPress={() => setEdit(!edit)} />
      </Section>
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 }}>
        {homeIds.map(rec).slice(0, more || edit ? undefined : 6).map((r) => (
          <Pressable key={r.id} onPress={() => (edit ? toggleHome(r) : setReciter(r.id))} style={({ pressed }) => [ROW, { width: '48.5%', minHeight: 72, gap: 8, padding: 9, borderRadius: 22, backgroundColor: r.id === reciter ? C.line : C.card, borderWidth: 1.5, borderColor: r.id === reciter ? C.gold : C.line, opacity: pressed ? 0.6 : 1 }]}>
            <Face r={r} size={42} />
            <Text numberOfLines={3} style={[T, { flex: 1, fontSize: 12, lineHeight: 18 }]}>{r.name}</Text>
            {edit && <Ionicons name="remove-circle" size={22} color="#e5484d" />}
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row-reverse', gap: 10, marginTop: 14 }}>
        <Chip grow on icon="person-add" text="إضافة قارئ" onPress={() => setPicker(true)} />
        {!edit && homeIds.length > 6 && <Chip grow icon={more ? 'chevron-up' : 'chevron-down'} text={more ? 'عرض أقل' : `${tr('عرض المزيد')} (${homeIds.length - 6})`} onPress={() => setMore(!more)} />}
      </View>
      <Section icon="book" text="السور" sub="114 سورة" />
      </>}
    </View>
  );

  const list = (items, header, empty) => (
    <FlatList data={items} keyExtractor={(k) => k} renderItem={row} ListHeaderComponent={header} initialNumToRender={8} windowSize={3} maxToRenderPerBatch={6} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }} ListEmptyComponent={<View style={{ marginTop: 40 }}>{typeof empty === 'string' ? <Text style={[S, { textAlign: 'center' }]}>{empty}</Text> : empty}</View>} />
  );
  const saved = data[tab];
  const libIds = [...new Set(saved.map((k) => k.split(':')[0]))];
  const libFilter = libIds.includes(libRec) ? libRec : '';
  const libItems = libFilter ? saved.filter((k) => k.startsWith(libFilter + ':')) : saved;
  const size = useMemo(() => {
    let n = 0;
    if (FS) data.downs.forEach((k) => { try { n += localFile(k).size || 0; } catch (e) {} });
    return (n / 1048576).toFixed(n ? 1 : 0);
  }, [data.downs]);
  const stat = (icon, value, label) => (
    <View style={{ flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 20, backgroundColor: '#ffffff1c' }}>
      <Ionicons name={icon} size={20} color="#fff" />
      <Text style={[T, { textAlign: 'center', color: '#fff', fontFamily: FB, fontSize: 20 }]}>{value}</Text>
      <Text style={[S, { textAlign: 'center', color: '#ffffffcc', fontSize: 11 }]}>{label}</Text>
    </View>
  );
  const libHead = (
    <View>
      <View style={{ marginTop: 12, marginBottom: 14, padding: 18, borderRadius: 32, backgroundColor: C.hero, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', width: 160, height: 160, borderRadius: 80, top: -70, left: -40, backgroundColor: '#ffffff14' }} />
        <Text style={[T, { color: '#fff', fontFamily: FQ, fontSize: 30 }]}>مكتبتي</Text>
        <View style={{ flexDirection: 'row-reverse', gap: 8, marginTop: 10 }}>
          {stat('heart', data.favs.length, 'المفضلة')}
          {stat('cloud-done', data.downs.length, 'التحميلات')}
          {stat('save', size, 'ميغا')}
        </View>
      </View>
      <Segment value={tab} onChange={(v) => { setTab(v); setLibRec(''); }} items={[['favs', 'المفضلة', 'heart'], ['downs', 'التحميلات', 'cloud-done']]} />
      {libIds.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }} contentContainerStyle={{ flexDirection: 'row-reverse', flexGrow: 1, gap: 8 }}>
          <Pill text="الكل" on={!libFilter} onPress={() => setLibRec('')} />
          {libIds.map((id) => <Pill key={id} text={rec(id).name} on={libFilter === id} onPress={() => setLibRec(id)} />)}
        </ScrollView>
      )}
      {libItems.length > 0 && <View style={{ flexDirection: 'row-reverse', gap: 10, marginBottom: 14 }}>
        <Chip grow on icon="play" text="تشغيل الكل" onPress={() => playAll(libItems)} />
        <Chip grow icon="shuffle" text="تشغيل عشوائي" onPress={() => playAll([...libItems].sort(() => Math.random() - 0.5))} />
      </View>}
    </View>
  );
  const libEmpty = (
    <View style={{ alignItems: 'center', gap: 14 }}>
      <Star size={110} color={C.gold}><Ionicons name={tab === 'favs' ? 'heart-outline' : 'cloud-download-outline'} size={42} color={C.gold} /></Star>
      <Text style={[S, { textAlign: 'center' }]}>{tab === 'favs' ? 'اضغط القلب بجانب أي سورة لتظهر هنا.' : 'اضغط السحابة بجانب أي سورة لتحميلها.'}</Text>
      <Chip on icon="book" text="تصفح السور" onPress={() => go(HOME)} />
    </View>
  );
  const look = [data.favs, data.downs, data.dark, data.accent, data.lang, data.font, ready, width];
  const pages = {
    adhan: useMemo(() => (ready ? <Adhan data={data} setData={setData} quran={player} /> : null), [ready, data.place, data.method, data.voice, data.adhanOn, data.adhanUrl, data.fajr, data.live, data.times, data.notif, data.dark, data.accent, data.lang, data.font]),
    home: useMemo(() => list(query ? found : all, homeHead, 'لا توجد سورة بهذا الاسم.'), [query, ...look, data.home, data.last, data.times, data.place, data.khatma, reciter, track, busy, more, edit]),
    library: useMemo(() => (later ? list(libItems, libHead, libEmpty) : null), [...look, track, busy, tab, libRec, later]),
  };

  const now = track && info(track);
  const peek = (by) => {
    if (!track) return null;
    const q = playlist.current, i = q.indexOf(track);
    if (i >= 0) return q[i + by] ? info(q[i + by]).name : null;
    return SURAHS[info(track).n - 1 + by] || null;
  };
  const action = (icon, text, on, onPress, loading) => (
    <Pressable onPress={onPress} style={({ pressed }) => ({ flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 22, backgroundColor: on ? C.gold : C.card, borderWidth: 1, borderColor: on ? C.gold : C.line, opacity: pressed ? 0.6 : 1 })}>
      {loading ? <ActivityIndicator color={C.gold} /> : <Ionicons name={icon} size={22} color={on ? C.on : C.gold} />}
      <Text style={[S, { textAlign: 'center', fontSize: 11, color: on ? C.on : C.sub }]}>{text}</Text>
    </Pressable>
  );
  const round = (icon, label, size, onPress) => (
    <Pressable onPress={onPress} accessibilityLabel={label} style={({ pressed }) => ({ width: size, height: size, borderRadius: size / 2, backgroundColor: C.line, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.5 : 1 })}>
      <Ionicons name={icon} size={size * 0.46} color={C.text} />
    </Pressable>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle={data.dark === false ? 'dark-content' : 'light-content'} backgroundColor={C.bg} />
      <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
        <View style={[ROW, { gap: 18 }]}>
          <Text style={[T, { flex: 1, fontFamily: FQ, fontSize: 30, color: C.gold }]}>تلاوة</Text>
          <Btn label="الوضع الليلي" icon={data.dark === false ? 'moon' : 'sunny'} color={C.gold} onPress={() => set({ dark: data.dark === false })} />
          <Btn label="الإعدادات" icon="settings-sharp" color={C.gold} onPress={() => setSettings(true)} />
        </View>
        <View style={{ flexDirection: 'row', backgroundColor: C.card, borderRadius: 24, padding: 5, borderWidth: 1, borderColor: C.line }}>
          {PAGES.map((p, i) => {
            const range = [(i - 1) * width, i * width, (i + 1) * width];
            return (
              <Pressable key={p} onPress={() => go(i)} style={{ flex: 1, alignItems: 'center', paddingVertical: 6 }}>
                <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, borderRadius: 19, backgroundColor: C.line, opacity: x.interpolate({ inputRange: range, outputRange: [0, 1, 0], extrapolate: 'clamp' }) }} />
                <Ionicons name={['time', 'library', 'home'][i]} size={20} color={C.gold} />
                <Text style={[T, { fontFamily: FB, fontSize: 12 }]}>{TITLES[i]}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Animated.ScrollView ref={scroller} horizontal pagingEnabled showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" scrollEventThrottle={16}
        onLayout={() => scroller.current?.scrollTo({ x: width * HOME, animated: false })} style={{ flex: 1, direction: 'ltr' }}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], { useNativeDriver: true })}>
        {PAGES.map((p, i) => {
          const range = [(i - 1) * width, i * width, (i + 1) * width];
          return (
            <Animated.View key={p} style={{ width, opacity: x.interpolate({ inputRange: range, outputRange: [0.3, 1, 0.3] }), transform: [{ scale: x.interpolate({ inputRange: range, outputRange: [0.9, 1, 0.9] }) }] }}>
              {pages[p]}
            </Animated.View>
          );
        })}
      </Animated.ScrollView>
      {now && (
        <Pressable onPress={() => setOpen(true)} style={[ROW, { margin: 10, padding: 12, borderRadius: 22, backgroundColor: now.r.color }]}>
          <View style={{ position: 'absolute', bottom: 0, right: 18, left: 18, height: 3, borderRadius: 2, backgroundColor: '#ffffff33', flexDirection: 'row-reverse' }}><View style={{ height: 3, borderRadius: 2, backgroundColor: '#fff', width: (status.duration ? Math.min(100, (status.currentTime / status.duration) * 100) : 0) + '%' }} /></View>
          <Star size={42} color="#fff"><Ionicons name="musical-note" size={16} color="#fff" /></Star>
          <View style={{ flex: 1 }}><Text style={[T, { color: '#fff', fontFamily: FQ, fontSize: 19 }]}>سورة {now.name}</Text><Text style={[S, { color: '#ffffffcc' }]}>{now.r.name}</Text></View>
          {status.isBuffering ? <ActivityIndicator color="#fff" /> : <Btn label="تشغيل أو إيقاف" icon={status.playing ? 'pause' : 'play'} size={30} color="#fff" onPress={toggle} />}
        </Pressable>
      )}
      {verses === 'home' && <Verses surah={vk.n} url={vk.r.url} time={track ? status.currentTime || 0 : 0} playing={status.playing} onToggle={track ? toggle : () => play(vKey)} onSeek={(v) => track && player.seekTo(v)} onClose={() => setVerses(false)} />}
      {settings && <Settings data={data} set={set} onClose={() => setSettings(false)} />}
      {tool === 'wird' && <Wird khatma={data.khatma} save={(khatma) => set({ khatma })} onClose={() => setTool(null)} />}
      {tool === 'azkar' && <Azkar onClose={() => setTool(null)} />}
      {tool === 'sebha' && <Sebha total={data.tasbih} addTotal={() => setData((d) => ({ ...d, tasbih: (d.tasbih || 0) + 1 }))} onClose={() => setTool(null)} />}
      <Reciters visible={picker} current={reciter} home={homeIds} onToggle={toggleHome} onClose={() => setPicker(false)} onPick={(x) => {
        addReciters([x]);
        setData((d) => ({ ...d, extra: [...(d.extra || []).filter((y) => y.id !== x.id), x] }));
        setReciter(x.id); setPicker(false);
      }} />
      <Modal visible={open && !!now} animationType="slide" onRequestClose={() => setOpen(false)}>
        {now && (
          <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
            <View style={{ backgroundColor: now.r.color, paddingTop: 44, paddingBottom: 58, alignItems: 'center', borderBottomLeftRadius: 48, borderBottomRightRadius: 48, overflow: 'hidden' }}>
              <View style={{ position: 'absolute', width: 260, height: 260, borderRadius: 130, top: -110, left: -70, backgroundColor: '#ffffff14' }} />
              <View style={{ position: 'absolute', width: 200, height: 200, borderRadius: 100, bottom: -80, right: -60, backgroundColor: '#00000022' }} />
              <View style={[ROW, { alignSelf: 'stretch', paddingHorizontal: 18, marginBottom: 14 }]}>
                <Btn label="إغلاق" icon="chevron-down" color="#fff" size={30} onPress={() => setOpen(false)} />
                <Text style={[T, { flex: 1, textAlign: 'center', color: '#ffffffcc', fontSize: 13 }]}>كتسمع دابا</Text>
                <Btn label="المفضلة" size={28} icon={data.favs.includes(track) ? 'heart' : 'heart-outline'} color="#fff" onPress={() => fav(track)} />
              </View>
              <Disc playing={status.playing} n={now.n} name={now.name} />
              <Text style={[T, { color: '#fff', textAlign: 'center', fontFamily: FB, fontSize: 19, marginTop: 14 }]}>{now.r.name}</Text>
              <Text style={[S, { color: '#ffffffbb', textAlign: 'center' }]}>{AYAT[now.n - 1]} آية</Text>
            </View>
            <View style={{ paddingHorizontal: 16 }}>
              <View style={{ marginTop: -36, padding: 18, borderRadius: 32, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, elevation: 8 }}>
                <Seek time={status.currentTime} total={status.duration || 0} onSeek={(v) => player.seekTo(v)} />
                <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
                  {round('play-skip-forward', 'السابقة', 46, () => step(-1))}
                  {round('play-forward', 'رجوع 15 ثانية', 52, () => player.seekTo(Math.max(0, status.currentTime - 15)))}
                  <Pressable onPress={toggle} accessibilityLabel="تشغيل أو إيقاف" style={({ pressed }) => ({ width: 84, height: 84, borderRadius: 42, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center', elevation: 5, transform: [{ scale: pressed ? 0.93 : 1 }] })}>
                    {status.isBuffering ? <ActivityIndicator color={C.on} /> : <Ionicons name={status.playing ? 'pause' : 'play'} size={38} color={C.on} />}
                  </Pressable>
                  {round('play-back', 'تقديم 15 ثانية', 52, () => player.seekTo(status.currentTime + 15))}
                  {round('play-skip-back', 'التالية', 46, () => step(1))}
                </View>
                <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', marginTop: 12 }}>
                  <Text style={[S, { fontSize: 11 }]}>{peek(-1) || ''}</Text>
                  <Text style={[S, { fontSize: 11 }]}>{peek(1) || ''}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row-reverse', gap: 8, marginTop: 12 }}>
                {action('repeat', 'تكرار', data.repeat, () => setData((d) => ({ ...d, repeat: !d.repeat })))}
                {action(data.downs.includes(track) ? 'checkmark-circle' : 'cloud-download-outline', 'تحميل', data.downs.includes(track), () => download(track), busy.includes(track))}
                {action('book-outline', 'عرض الآيات', false, () => setVerses('player'))}
              </View>
              <View style={[ROW, { marginTop: 12, padding: 10, gap: 8, borderRadius: 24, backgroundColor: C.card }]}>
                <Ionicons name="moon" size={20} color={C.gold} />
                <Text style={[S, { flex: 1 }]}>النوم</Text>
                {SLEEPS.map((m) => <Pressable key={m} onPress={() => setSleep({ m, at: m ? Date.now() + m * 60000 : 0 })} style={{ minWidth: 44, alignItems: 'center', paddingVertical: 7, paddingHorizontal: 10, borderRadius: 16, backgroundColor: sleep.m === m ? C.gold : C.line }}><Text style={[S, { color: sleep.m === m ? C.on : C.text }]}>{m ? String(m) : '✕'}</Text></Pressable>)}
              </View>
              <LiveAyah player={player} live surah={now.n} url={now.r.url} onAll={() => setVerses('player')} />
              {verses === 'player' && <Verses surah={now.n} url={now.r.url} time={status.currentTime || 0} playing={status.playing} onToggle={toggle} onSeek={(v) => player.seekTo(v)} onClose={() => setVerses(false)} />}
            </View>
          </ScrollView>
        )}
      </Modal>
    </SafeAreaView>
  );
}

class Guard extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: C.bg }}>
        <Text style={[T, { textAlign: 'center' }]}>حدث خطأ. صور هذه الرسالة وأرسلها.</Text>
        <Text selectable style={[S, { textAlign: 'center', marginVertical: 16 }]}>{String(this.state.error?.message)}</Text>
        <Pill text="إعادة المحاولة" on onPress={() => this.setState({ error: null })} />
      </View>
    );
  }
}

export default function App() {
  const [loaded, error] = useFonts({ Tajawal_500Medium, Tajawal_800ExtraBold, Amiri_700Bold, Cairo_500Medium, Cairo_800ExtraBold, Almarai_400Regular, Almarai_800ExtraBold, Changa_500Medium, Changa_800ExtraBold, ElMessiri_500Medium, ElMessiri_700Bold, ReemKufi_500Medium, ReemKufi_700Bold, NotoKufiArabic_500Medium, NotoKufiArabic_800ExtraBold, IBMPlexSansArabic_500Medium, IBMPlexSansArabic_700Bold, ScheherazadeNew_500Medium, ScheherazadeNew_700Bold, ArefRuqaa_400Regular, ArefRuqaa_700Bold, Lateef_500Medium, Lateef_800ExtraBold });
  if (!loaded && !error) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  return <SafeAreaProvider><Guard><Main /></Guard></SafeAreaProvider>;
}
