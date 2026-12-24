import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text as RNText, TextInput, FlatList, Pressable, ScrollView, Modal, Alert, StatusBar, ActivityIndicator, Animated, Platform, useWindowDimensions, PanResponder, Easing, Switch, Vibration, AppState } from 'react-native';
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
  'التفسير الميسر': ['Tafsir Muyassar', 'Tafsir Muyassar'],
  'اضغط مطولاً على آية لعرض تفسيرها': ['Appui long sur un verset pour le tafsir', 'Long press a verse for tafsir'],
  'تعذر جلب التفسير. تحقق من الإنترنت.': ['Tafsir indisponible. Vérifiez Internet.', 'Tafsir unavailable. Check internet.'],
  'اليوم': ['Aujourd’hui', 'Today'],
  'من الختمة': ['de la khatma', 'of khatma'],
  'الجزء': ['Juz', 'Juz'],
  'أيام باقية': ['jours restants', 'days left'],
  'ختمات': ['khatmas', 'khatmas'],
  'ورد اليوم': ['Wird du jour', 'Today’s wird'],
  'السابقة': ['Précédente', 'Previous'],
  'الدورات': ['Tours', 'Rounds'],
  'المجموع': ['Total', 'Total'],
  'تصفير العداد': ['Remettre à zéro', 'Reset'],
  'سمعتها': ['Écoutées', 'Played'],
  'مسح السجل': ['Effacer l’historique', 'Clear history'],
  'بدون إنترنت': ['Hors ligne', 'Offline'],
  'تحتاج إنترنت': ['En ligne', 'Needs internet'],
  'المصحف كامل': ['Tout le Coran', 'Full Quran'],
  'تذكيرات الأذكار وسورة الكهف': ['Rappels adhkar et Al-Kahf', 'Adhkar and Al-Kahf reminders'],
  'الصباح والمساء ويوم الجمعة': ['Matin, soir et vendredi', 'Morning, evening, Friday'],
  'تنبيه قبل الصلاة (يحتاج تفعيل تنبيه الأذان)': ['Rappel avant la prière (alerte adhan requise)', 'Pre-prayer alert (needs adhan alert)'],
  'بدون': ['Aucun', 'Off'],
  'الويدجت والتخزين': ['Widget et stockage', 'Widget and storage'],
  'حفظ السور المسموعة': ['Garder les sourates écoutées', 'Keep played surahs'],
  'باش تسمعها من بعد بلا إنترنت': ['Pour les réécouter hors ligne', 'Replay them offline'],
  'أضف الويدجت للشاشة الرئيسية': ['Ajouter le widget', 'Add home widget'],
  'إلغاء': ['Annuler', 'Cancel'],
  'حذف': ['Supprimer', 'Delete'],
  'اقرأ الورد': ['Lire le wird', 'Read wird'],
  'قرأته من المصحف': ['Lu dans le Mushaf', 'Read in Mushaf'],
  'بدء ختمة جديدة': ['Nouvelle khatma', 'New khatma'],
  'مدة الختمة': ['Durée', 'Duration'],
  'أذكار الصباح': ['Adhkar du matin', 'Morning adhkar'],
  'أذكار المساء': ['Adhkar du soir', 'Evening adhkar'],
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
let openDialog = null;
const say = (title, msg, buttons, icon) => {
  if (openDialog && Platform.OS !== 'ios') return openDialog({ title, msg, buttons, icon });
  Alert.alert(tr(title), tr(msg), buttons?.map((b) => ({ ...b, text: tr(b.text) })));
};

// نافذة تنبيه بتصميم التطبيق (تحميل، حذف، ورسائل الأخطاء)
function Dialog() {
  const [d, setD] = useState(null);
  useEffect(() => { openDialog = setD; return () => { openDialog = null; }; }, []);
  if (!d) return null;
  const danger = d.buttons?.some((b) => b.style === 'destructive');
  const color = danger ? '#e5484d' : C.gold;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={() => setD(null)}>
      <Pressable onPress={() => setD(null)} style={{ flex: 1, backgroundColor: '#000000a8', justifyContent: 'flex-end', padding: 14 }}>
        <Pressable onPress={() => {}} style={{ padding: 20, borderRadius: 32, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center' }}>
          <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: color + '26', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
            <Ionicons name={d.icon || (danger ? 'trash' : 'information-circle')} size={34} color={color} />
          </View>
          <Text style={[T, { textAlign: 'center', fontFamily: FB, fontSize: 20 }]}>{d.title}</Text>
          {!!d.msg && <Text style={[S, { textAlign: 'center', fontSize: 14, lineHeight: 24, marginTop: 6 }]}>{d.msg}</Text>}
          <View style={{ flexDirection: 'row-reverse', gap: 10, marginTop: 18, alignSelf: 'stretch' }}>
            {(d.buttons || [{ text: 'تم' }]).map((b) => { const main = b.style !== 'cancel'; return (
              <Pressable key={b.text} onPress={() => { setD(null); b.onPress?.(); }} style={({ pressed }) => ({ flex: 1, paddingVertical: 14, borderRadius: 22, alignItems: 'center', backgroundColor: main ? color : C.line, opacity: pressed ? 0.6 : 1 })}>
                <Text style={[T, { textAlign: 'center', fontFamily: FB, color: main ? (danger ? '#fff' : C.on) : C.text }]}>{b.text}</Text>
              </Pressable>); })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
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
function useAyat(surah, url, time, duration) {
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
      const mk = 'timing:' + path(url) + ':' + surah;
      let t = JSON.parse((await AsyncStorage.getItem(mk)) || 'null');
      if (!t) {
        reads ||= getJson('https://mp3quran.net/api/v3/ayat_timing/reads').catch((e) => { reads = null; throw e; });
        const j = await reads;
        const read = (Array.isArray(j) ? j : j.reads).find((x) => path(x.folder_url) === path(url));
        const res = read ? await getJson(`https://mp3quran.net/api/v3/ayat_timing?surah=${surah}&read=${read.id}`) : [];
        t = Array.isArray(res) ? res : res.ayat_timing || [];
        if (t.length) AsyncStorage.setItem(mk, JSON.stringify(t)).catch(() => {});
      }
      if (live) setMarks(t);
    })().catch(() => live && setMarks([]));
    return () => { live = false; };
  }, [surah, url, retry]);
  // إلا ما كانش توقيت للقارئ: كنقسمو مدة السورة حسب طول كل آية (تقريبي)
  const approx = !!marks && !marks.length;
  const sync = useMemo(() => {
    if (!approx || !ayahs || !duration) return marks;
    const total = ayahs.reduce((n, a) => n + a.text.length, 0);
    let at = 0;
    return ayahs.map((a) => { const start = at; at += (a.text.length / total) * duration * 1000; return { ayah: a.n, start_time: start, end_time: at }; });
  }, [marks, ayahs, duration]);
  const active = (sync || []).reduce((a, m) => (m.start_time <= time * 1000 ? +m.ayah : a), 0);
  return { ayahs, marks: sync, approx, failed, active, again: () => setRetry(retry + 1) };
}

function LiveAyah({ player, live, surah, url, onAll }) {
  const status = useAudioPlayerStatus(player);
  const { ayahs, active, failed, again } = useAyat(surah, url, live ? status.currentTime || 0 : 0, live ? status.duration || 0 : 0);
  const a = ayahs && (ayahs.find((v) => v.n === active) || ayahs[0]);
  return (
    <Pressable onPress={failed ? again : onAll} style={({ pressed }) => ({ marginTop: 12, padding: 16, borderRadius: 26, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, opacity: pressed ? 0.6 : 1 })}>
      <View style={[ROW, { gap: 8 }]}><Ionicons name="book" size={18} color={C.gold} /><Text style={[S, { flex: 1 }]}>سورة {SURAHS[surah - 1]}{a ? ' | ' : ''}{a ? 'الآية ' : ''}{a?.n}</Text><Text style={[S, { color: C.gold }]}>كل الآيات</Text></View>
      <Text numberOfLines={4} style={[T, { fontFamily: FQ, fontSize: 22, lineHeight: 44, textAlign: 'center', writingDirection: 'rtl' }]}>{failed ? 'تعذر جلب الآيات، اضغط لإعادة المحاولة' : a ? a.text : '...'}</Text>
    </Pressable>
  );
}

function Verses({ surah, url, time, duration, playing, onToggle, onSeek, onClose }) {
  const [rep, setRep] = useState(null);
  const count = useRef(0);
  const wait = useRef(false);
  const { ayahs, marks, approx, failed, again, active } = useAyat(surah, url, time, duration);
  const [showAll, setShowAll] = useState(false);
  const [opened, setOpened] = useState({});
  const [tafsir, setTafsir] = useState(null);
  const [tafsirFailed, setTafsirFailed] = useState(false);
  const need = showAll || Object.values(opened).some(Boolean);
  useEffect(() => {
    if (!need || tafsir) return;
    let live = true;
    setTafsirFailed(false);
    (async () => {
      const key = 'tafsir:' + surah;
      let list = JSON.parse((await AsyncStorage.getItem(key)) || 'null');
      if (!list) {
        list = (await getJson(`https://api.alquran.cloud/v1/surah/${surah}/ar.muyassar`)).data.ayahs.map((a) => a.text);
        AsyncStorage.setItem(key, JSON.stringify(list)).catch(() => {});
      }
      if (live) setTafsir(list);
    })().catch(() => { if (live) { setTafsirFailed(true); setShowAll(false); setOpened({}); } });
    return () => { live = false; };
  }, [need, surah]);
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
      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <Pill text="التفسير الميسر" on={showAll} onPress={() => setShowAll(!showAll)} />
        <Text style={[S, { flex: 1, fontSize: 11 }]}>{tafsirFailed ? 'تعذر جلب التفسير. تحقق من الإنترنت.' : 'اضغط مطولاً على آية لعرض تفسيرها'}</Text>
      </View>
      {approx && <Text style={[S, { textAlign: 'center', marginBottom: 8 }]}>التتبع تقريبي لهذا القارئ.</Text>}
      {!!marks?.length && <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <Pill text="تكرار للحفظ" on={!!rep} onPress={() => { count.current = 0; setRep(rep ? null : { times: 3 }); }} />
        {rep && [3, 5, 10, 999].map((n) => <Pill key={n} text={n === 999 ? '∞' : n + '×'} on={rep.times === n} onPress={() => { count.current = 0; setRep({ ...rep, times: n }); }} />)}
      </View>}
      {rep && <Text style={[S, { marginBottom: 8, textAlign: 'center' }]}>{rep.from ? 'المقطع: ' + rep.from + ' - ' + rep.to + '. اضغط آية لاحقة لتمديده.' : 'اضغط على آية البداية، ثم على آية النهاية.'}</Text>}
      {failed ? <Option icon="refresh" title="تعذر جلب الآيات" sub="تحقق من الإنترنت ثم أعد المحاولة" onPress={again} />
        : !ayahs ? <ActivityIndicator color={C.gold} /> : (
          <FlatList ref={ref} data={ayahs} keyExtractor={(a) => String(a.n)} initialNumToRender={12} extraData={[active, rep, showAll, opened, tafsir]}
            onScrollToIndexFailed={({ index, averageItemLength }) => { ref.current?.scrollToOffset({ offset: index * averageItemLength }); setTimeout(() => ref.current?.scrollToIndex({ index, viewPosition: 0.35 }), 300); }}
            renderItem={({ item }) => { const on = item.n === active; return (
              <Pressable onPress={() => tap(item.n)} onLongPress={() => setOpened((o) => ({ ...o, [item.n]: !o[item.n] }))} style={{ padding: 16, marginBottom: 8, borderRadius: 20, backgroundColor: on || (rep?.from <= item.n && item.n <= rep?.to) ? C.line : C.card, borderWidth: 1, borderColor: on ? C.gold : 'transparent' }}>
                <Text style={[T, { fontFamily: FQ, fontSize: 25, lineHeight: 52, writingDirection: 'rtl', color: on ? C.gold : C.text }]}>{item.text} ﴿{item.n.toLocaleString('ar-EG')}﴾</Text>
                {(showAll || opened[item.n]) && <View style={{ marginTop: 8, padding: 12, borderRadius: 16, backgroundColor: C.bg, borderRightWidth: 3, borderRightColor: C.gold }}>
                  {tafsir ? <Text style={[T, { fontSize: 14, lineHeight: 26, writingDirection: 'rtl' }]}>{tafsir[item.n - 1]}</Text> : <ActivityIndicator color={C.gold} />}
                </View>}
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
        <FlatList data={days} keyExtractor={(d) => d.iso} initialNumToRender={5} showsVerticalScrollIndicator={false}
          ListHeaderComponent={<View style={{ padding: 16, marginBottom: 12, borderRadius: 28, backgroundColor: C.hero, alignItems: 'center' }}><Ionicons name="location" size={22} color="#fff" /><Text style={[T, { textAlign: 'center', color: '#fff', fontFamily: FB, fontSize: 20 }]}>{place.name}</Text><Text style={[S, { textAlign: 'center', color: '#ffffffcc' }]}>محفوظة فالهاتف وتخدم بلا إنترنت</Text></View>}
          renderItem={({ item: d }) => {
            const at = new Date(d.iso + 'T12:00:00');
            const isToday = d.iso === iso();
            return (
              <View style={{ marginBottom: 12, borderRadius: 26, backgroundColor: C.card, borderWidth: isToday ? 2 : 1, borderColor: isToday ? C.gold : C.line, overflow: 'hidden' }}>
                <View style={[ROW, { padding: 12, backgroundColor: isToday ? C.line : 'transparent' }]}>
                  <View style={{ width: 52, height: 52, borderRadius: 18, backgroundColor: isToday ? C.gold : C.line, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={[T, { textAlign: 'center', fontFamily: FB, fontSize: 18, color: isToday ? C.on : C.gold }]}>{at.getDate()}</Text>
                    <Text style={[S, { textAlign: 'center', fontSize: 10, color: isToday ? C.on : C.sub }]}>/{at.getMonth() + 1}</Text>
                  </View>
                  <View style={{ flex: 1 }}><Text style={[T, { fontFamily: FB, fontSize: 17 }]}>{DAYS[at.getDay()]}</Text><Text style={[S, { color: C.gold }]}>{L === 'ar' ? d.ar : d.en}</Text></View>
                  {isToday && <View style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, backgroundColor: C.gold }}><Text style={[S, { color: C.on }]}>اليوم</Text></View>}
                </View>
                <View style={{ flexDirection: 'row-reverse', gap: 5, padding: 8 }}>
                  {PRAYERS.map((p) => <View key={p[0]} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 16, backgroundColor: C.bg }}><Ionicons name={p[2]} size={16} color={C.gold} /><Text style={[S, { textAlign: 'center', fontSize: 11 }]}>{p[1]}</Text><Text style={[T, { textAlign: 'center', fontFamily: FB, fontSize: 13 }]}>{d.t[p[0]].slice(0, 5)}</Text></View>)}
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
  const spin = useRef(new Animated.Value(0)).current;
  const angle = useRef(0);
  const was = useRef(false);
  const rad = Math.PI / 180, a = place.lat * rad, k = 21.4225 * rad, d = (39.8262 - place.lon) * rad;
  const bearing = Math.round((Math.atan2(Math.sin(d), Math.cos(a) * Math.tan(k) - Math.sin(a) * Math.cos(d)) / rad + 360) % 360);
  const km = Math.round(12742 * Math.asin(Math.sqrt(Math.sin((k - a) / 2) ** 2 + Math.cos(a) * Math.cos(k) * Math.sin(d / 2) ** 2)));
  useEffect(() => {
    let sub, closed = false;
    if (Loc && Platform.OS !== 'web') (async () => {
      if (!(await Loc.requestForegroundPermissionsAsync()).granted) return;
      sub = await Loc.watchHeadingAsync((h) => setHeading(Math.round(h.trueHeading >= 0 ? h.trueHeading : h.magHeading)));
      if (closed) sub.remove();
    })().catch(() => {});
    return () => { closed = true; sub?.remove(); };
  }, []);
  const diff = ((bearing - (heading || 0) + 540) % 360) - 180;
  const ok = heading !== null && Math.abs(diff) < 5;
  useEffect(() => {
    // أقصر طريق باش الدائرة ما تدورش دورة كاملة عند 0/360
    angle.current += ((-(heading || 0) - angle.current) % 360 + 540) % 360 - 180;
    Animated.timing(spin, { toValue: angle.current, duration: 180, useNativeDriver: true }).start();
  }, [heading]);
  useEffect(() => { if (ok && !was.current) Vibration.vibrate(60); was.current = ok; }, [ok]);
  const green = '#2fbf71';
  const at = (deg, child, key) => <View key={key} pointerEvents="none" style={{ position: 'absolute', width: 280, height: 280, alignItems: 'center', paddingTop: 10, transform: [{ rotate: deg + 'deg' }] }}>{child}</View>;
  const hint = heading === null ? 'البوصلة غير متاحة. الزاوية محسوبة من الشمال.' : ok ? 'أنت في اتجاه القبلة' : diff > 0 ? 'أدر الهاتف نحو اليمين' : 'أدر الهاتف نحو اليسار';
  return (
    <Sheet visible title="اتجاه القبلة" onClose={onClose}>
      <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: 20 }}>
        <Text style={[S, { textAlign: 'center' }]}>{place.name}</Text>
        <Ionicons name="caret-down" size={40} color={ok ? green : C.text} style={{ marginTop: 12, marginBottom: -6 }} />
        <View style={{ width: 300, height: 300, borderRadius: 150, borderWidth: 10, borderColor: ok ? green : C.line, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={{ width: 280, height: 280, transform: [{ rotate: spin.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] }) }] }}>
            {Array.from({ length: 24 }, (_, i) => at(i * 15, <View style={{ width: 2, height: i % 6 ? 7 : 0, backgroundColor: C.sub }} />, i))}
            {['ش', 'ق', 'ج', 'غ'].map((n, i) => at(i * 90, <Text style={[T, { textAlign: 'center', fontFamily: FB, color: i ? C.sub : '#e5484d' }]}>{n}</Text>, n))}
            {at(bearing, <View style={{ alignItems: 'center', marginTop: 22 }}>
              <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: ok ? green : C.gold, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="cube" size={28} color={C.on} /></View>
              <View style={{ width: 4, height: 60, borderRadius: 2, backgroundColor: ok ? green : C.gold }} />
            </View>, 'kaaba')}
          </Animated.View>
          <View style={{ position: 'absolute', width: 18, height: 18, borderRadius: 9, backgroundColor: ok ? green : C.gold }} />
        </View>
        <Text style={[T, { textAlign: 'center', fontFamily: FB, fontSize: 19, marginTop: 20, color: ok ? green : C.text }]}>{hint}</Text>
        <View style={{ flexDirection: 'row-reverse', gap: 10, marginTop: 14, alignSelf: 'stretch' }}>
          <Tile icon="compass" title={bearing + '°'} sub="زاوية القبلة" />
          <Tile icon="navigate" title={String(km)} sub="كيلومتر إلى مكة" />
        </View>
        <Text style={[S, { textAlign: 'center', marginTop: 14 }]}>ضع الهاتف مستوياً بعيداً عن المعادن. إذا كانت القراءة غير دقيقة فحرّكه على شكل 8.</Text>
      </ScrollView>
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

async function showLive(place, method, live) {
  if (live && N) await N.requestPermissionsAsync();
  const days = await getMonth(place, method);
  const list = days.flatMap((d) => PRAYERS.map((p) => {
    const hm = d.t[p[0]].slice(0, 5), [h, m] = hm.split(':');
    const clock = String(+h % 12 || 12).padStart(2, '0') + ':' + m + ' ' + (L === 'ar' ? (+h < 12 ? 'ص' : 'م') : (+h < 12 ? 'AM' : 'PM'));
    return { at: new Date(d.iso + 'T' + hm + ':00').getTime(), title: (L === 'ar' ? d.ar : d.en) + '  |  ' + place.name, label: tr(p[1]) + ', ' + clock, name: tr(p[1]), clock };
  })).filter((x) => x.at > Date.now());
  Live.show(JSON.stringify(list), live);
}

let queue = Promise.resolve();
async function adhanChannel(key) {
  await N.setNotificationChannelAsync?.('adhan-' + key, {
    name: 'الأذان: ' + LOCAL[key][1], importance: N.AndroidImportance.HIGH, sound: `adhan_${key}.mp3`,
    audioAttributes: { usage: N.AndroidAudioUsage.ALARM, contentType: N.AndroidAudioContentType.SONIFICATION },
  });
  return 'adhan-' + key;
}
function notify(place, method, o) {
  queue = queue.catch(() => {}).then(async () => {
    await N.cancelAllScheduledNotificationsAsync();
    // ما نمسحوش إشعار الأذان اللي كيتسمع دابا
    await N.dismissNotificationAsync('next');
    if (!o.adhan && !o.remind) return;
    await N.setNotificationChannelAsync?.('prayer', { name: 'الصلاة القادمة', importance: N.AndroidImportance.LOW });
    await N.setNotificationChannelAsync?.('remind', { name: 'التذكيرات', importance: N.AndroidImportance.DEFAULT });
    if (!(await N.requestPermissionsAsync()).granted) return say('الإشعارات غير مسموحة', 'فعّلها من إعدادات الهاتف.');
    const normal = o.adhan ? await adhanChannel(o.voice) : null;
    const dawn = o.adhan && o.fajr ? await adhanChannel('fajr') : normal;
    const days = (await getMonth(place, method)).slice(0, 14);
    const at = (d, key) => new Date(d.iso + 'T' + d.t[key].slice(0, 5) + ':00');
    const jobs = [];
    const add = (date, content, channelId) => { if (date > new Date()) jobs.push({ date, content, channelId }); };
    for (const d of days) {
      if (o.adhan) for (const p of PRAYERS) {
        if (o.muted[p[0]]) continue;
        const isFajr = p[0] === 'Fajr' && o.fajr;
        add(at(d, p[0]), { title: 'حان وقت صلاة ' + p[1], body: d.ar + '  |  ' + place.name, sound: `adhan_${isFajr ? 'fajr' : o.voice}.mp3` }, isFajr ? dawn : normal);
        if (o.pre) add(new Date(at(d, p[0]) - o.pre * 60000), { title: 'بقي ' + o.pre + ' دقائق على صلاة ' + p[1], body: place.name, sound: 'default' }, 'remind');
      }
      if (o.remind) {
        add(new Date(+at(d, 'Fajr') + 30 * 60000), { title: 'أذكار الصباح', body: 'ابدأ يومك بذكر الله', sound: 'default' }, 'remind');
        add(new Date(+at(d, 'Asr') + 20 * 60000), { title: 'أذكار المساء', body: 'لا تنس أذكار المساء', sound: 'default' }, 'remind');
        if (new Date(d.iso + 'T12:00:00').getDay() === 5) add(new Date(d.iso + 'T10:00:00'), { title: 'يوم الجمعة', body: 'لا تنس قراءة سورة الكهف', sound: 'default' }, 'remind');
      }
    }
    jobs.sort((a, b) => a.date - b.date);
    const soon = jobs.slice(0, Platform.OS === 'ios' ? 62 : 200);
    if (!soon.length) return;
    for (const x of soon) await N.scheduleNotificationAsync({ content: x.content, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: x.date, channelId: x.channelId } });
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
        <ScrollView key={page} showsVerticalScrollIndicator={false}>
          <View style={[ROW, { justifyContent: 'space-between', marginBottom: 8 }]}>
            <Text style={[S, { color: C.gold }]}>الجزء {juz(page)}</Text>
            <Text style={S}>صفحة {page} من 604</Text>
          </View>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: C.line, flexDirection: 'row-reverse', marginBottom: 12 }}><View style={{ height: 6, borderRadius: 3, backgroundColor: C.gold, width: Math.max(0, Math.min(100, ((page - k.page + 1) / (end - k.page + 1)) * 100)) + '%' }} /></View>
          {failed ? <Option icon="refresh" title="تعذر جلب الآيات" onPress={() => load(page)} /> : !ayahs ? <ActivityIndicator color={C.gold} /> :
            <View style={{ padding: 16, borderRadius: 28, backgroundColor: C.card, borderWidth: 2, borderColor: C.gold }}>
              <Text style={[T, { textAlign: 'center', writingDirection: 'rtl', fontFamily: FQ, fontSize: 24, lineHeight: 50 }]}>{ayahs.map((a) => (a.n === 1 ? '\n〔 سورة ' + SURAHS[a.s - 1] + ' 〕\n' : '') + a.text + ' ﴿' + a.n.toLocaleString('ar-EG') + '﴾ ').join('')}</Text>
            </View>}
          {ayahs && <View style={{ flexDirection: 'row-reverse', gap: 10, marginVertical: 16 }}>
            {page > k.page && <Chip icon="arrow-forward" text="السابقة" onPress={() => load(page - 1)} />}
            {page < end ? <Chip grow on icon="arrow-back" text="الصفحة التالية" onPress={() => load(page + 1)} /> : <Chip grow on icon="checkmark-done" text="أتممت ورد اليوم" onPress={finish} />}
          </View>}
        </ScrollView>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{ alignItems: 'center', paddingVertical: 8 }}>
            <Ring size={230} total={60} dot={8} filled={Math.round(((k.page - 1) / 604) * 60)}>
              <Text style={[T, { textAlign: 'center', fontFamily: FB, fontSize: 50, color: C.gold }]}>{Math.floor(((k.page - 1) / 604) * 100)}%</Text>
              <Text style={[S, { textAlign: 'center' }]}>من الختمة</Text>
            </Ring>
          </View>
          <View style={{ flexDirection: 'row-reverse', gap: 8, marginTop: 8 }}>
            {[['bookmark', juz(k.page), 'الجزء'], ['hourglass', Math.ceil((605 - k.page) / per), 'أيام باقية'], ['trophy', k.done || 0, 'ختمات']].map(([icon, v, n]) => <Tile key={n} icon={icon} title={String(v)} sub={n} />)}
          </View>
          <View style={{ marginTop: 14, padding: 18, borderRadius: 30, backgroundColor: C.hero }}>
            <Text style={[T, { color: '#fff', textAlign: 'center', fontFamily: FQ, fontSize: 28 }]}>ورد اليوم</Text>
            <Text style={[T, { color: '#ffffffdd', textAlign: 'center' }]}>من صفحة {k.page} إلى {end}</Text>
            <View style={{ flexDirection: 'row-reverse', gap: 10, marginTop: 14 }}><Chip grow on icon="book" text="اقرأ الورد" onPress={() => load(k.page)} /><Chip grow icon="checkmark" text="قرأته من المصحف" onPress={finish} /></View>
          </View>
          <Section icon="calendar" text="مدة الختمة" />
          <View style={{ flexDirection: 'row-reverse', gap: 8 }}>{[10, 15, 30, 60].map((d) => <Tile key={d} icon="time-outline" title={d + ' يوم'} on={k.days === d} onPress={() => save({ ...k, days: d })} />)}</View>
          <View style={{ marginTop: 14, alignItems: 'center' }}><Pill text="بدء ختمة جديدة" onPress={() => say('بدء ختمة جديدة؟', '', [{ text: 'إلغاء', style: 'cancel' }, { text: 'نعم', onPress: () => save({ ...k, page: 1 }) }], 'book')} /></View>
        </ScrollView>
      )}
    </Sheet>
  );
}

const juz = (p) => Math.max(1, Math.min(30, Math.floor((p - 2) / 20) + 1));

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
  const items = AZKAR[time];
  const ready = items.filter(([text, count]) => (done[time + text] || 0) >= count).length;
  return (
    <Sheet visible title="الأذكار" onClose={onClose}>
      <Segment value={time} onChange={setTime} items={[['am', 'أذكار الصباح', 'sunny'], ['pm', 'أذكار المساء', 'moon']]} />
      <View style={{ padding: 14, borderRadius: 24, backgroundColor: C.hero, marginBottom: 12 }}>
        <View style={[ROW, { justifyContent: 'space-between' }]}>
          <Text style={[T, { color: '#fff', fontFamily: FB }]}>{ready} / {items.length}</Text>
          <Btn label="إعادة" icon="refresh" color="#fff" onPress={() => setDone((d) => Object.fromEntries(Object.entries(d).filter(([key]) => !key.startsWith(time))))} />
        </View>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: '#ffffff33', flexDirection: 'row-reverse', marginTop: 8 }}><View style={{ height: 8, borderRadius: 4, backgroundColor: '#fff', width: (ready / items.length) * 100 + '%' }} /></View>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {items.map(([text, count], i) => { const left = count - (done[time + text] || 0); return (
          <Pressable key={time + text} onPress={() => { if (!left) return; setDone((d) => ({ ...d, [time + text]: (d[time + text] || 0) + 1 })); if (left === 1) Vibration.vibrate(80); }} style={({ pressed }) => ({ marginBottom: 12, borderRadius: 28, backgroundColor: C.card, borderWidth: 1.5, borderColor: left ? C.line : C.gold, overflow: 'hidden', opacity: pressed ? 0.7 : left ? 1 : 0.55, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
            <View style={{ padding: 18 }}>
              <View style={[ROW, { justifyContent: 'space-between', marginBottom: 6 }]}>
                <Star size={34} color={C.gold}><Text style={[S, { textAlign: 'center', color: C.gold }]}>{i + 1}</Text></Star>
                <Text style={S}>{count}×</Text>
              </View>
              <Text style={[T, { textAlign: 'center', fontFamily: FQ, fontSize: 21, lineHeight: 42 }]}>{text}</Text>
            </View>
            <View style={{ paddingVertical: 10, alignItems: 'center', backgroundColor: left ? C.line : C.gold }}>
              {left ? <Text style={[T, { textAlign: 'center', fontFamily: FB, fontSize: 18, color: C.gold }]}>{left}</Text> : <Ionicons name="checkmark-circle" size={22} color={C.on} />}
            </View>
          </Pressable>); })}
      </ScrollView>
    </Sheet>
  );
}

function Sebha({ total, addTotal, onClose }) {
  const words = ['سبحان الله', 'الحمد لله', 'الله أكبر', 'لا إله إلا الله', 'أستغفر الله'];
  const [word, setWord] = useState(words[0]);
  const [n, setN] = useState(0);
  const count = () => { setN(n + 1); addTotal(); Vibration.vibrate((n + 1) % 33 === 0 ? 300 : 15); };
  return (
    <Sheet visible title="السبحة" onClose={onClose}>
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>{words.map((w) => <Pill key={w} text={w} on={w === word} onPress={() => { setWord(w); setN(0); }} />)}</View>
      <Pressable onPress={count} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {({ pressed }) => (
          <Ring size={310} total={33} dot={17} filled={n && n % 33 === 0 ? 33 : n % 33}>
            <View style={{ width: 236, height: 236, borderRadius: 118, backgroundColor: C.hero, alignItems: 'center', justifyContent: 'center', elevation: 8, transform: [{ scale: pressed ? 0.95 : 1 }] }}>
              <Text style={[T, { color: '#fff', textAlign: 'center', fontFamily: FB, fontSize: 68 }]}>{n}</Text>
              <Text style={[T, { color: '#fff', textAlign: 'center', fontFamily: FQ, fontSize: 24 }]}>{word}</Text>
            </View>
          </Ring>
        )}
      </Pressable>
      <View style={{ flexDirection: 'row-reverse', gap: 8, marginBottom: 12 }}>
        <Tile icon="repeat" title={String(Math.floor(n / 33))} sub="الدورات" />
        <Tile icon="infinite" title={String(total || 0)} sub="المجموع" />
        <Tile icon="refresh" title="تصفير العداد" onPress={() => setN(0)} />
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

// العدّ التنازلي الكامل (ساعات:دقائق:ثواني) مع تقدم الوقت بين الصلاتين
function Countdown({ t, hijri, place }) {
  const [, tick] = useState(0);
  useEffect(() => { const id = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(id); }, []);
  const d = new Date(), now = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
  const secs = t ? PRAYERS.map((p) => mins(t[p[0]]) * 60) : [];
  let i = secs.findIndex((x) => x > now);
  if (i < 0) i = 0;
  const left = t ? (secs[i] - now + 86400) % 86400 : 0;
  const span = t ? (secs[i] - secs[(i + 4) % 5] + 86400) % 86400 : 1;
  const done = t ? Math.max(0, Math.min(1, 1 - left / span)) : 0;
  const parts = [[Math.floor(left / 3600), 'ساعة'], [Math.floor(left / 60) % 60, 'دقيقة'], [left % 60, 'ثانية']];
  const white = { color: '#fff', textAlign: 'center' };
  return (
    <View style={{ borderRadius: 34, padding: 20, backgroundColor: C.hero, overflow: 'hidden', elevation: 6 }}>
      <Ionicons name="moon" size={170} color="#ffffff0d" style={{ position: 'absolute', left: -30, top: -30 }} />
      <Text style={[S, white, { color: '#ffffffcc' }]}>{place}{hijri ? '  |  ' + hijri : ''}</Text>
      <Text style={[T, white, { fontFamily: FQ, fontSize: 38, lineHeight: 62 }]}>{t ? PRAYERS[i][1] : '...'}</Text>
      <Text style={[T, white, { fontFamily: FB, fontSize: 22 }]}>{t ? t[PRAYERS[i][0]].slice(0, 5) : '--:--'}</Text>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
        {parts.map(([v, n]) => (
          <View key={n} style={{ flex: 1, paddingVertical: 10, borderRadius: 22, backgroundColor: '#00000038', alignItems: 'center' }}>
            <Text style={[T, white, { fontFamily: FB, fontSize: 38 }]}>{t ? String(v).padStart(2, '0') : '--'}</Text>
            <Text style={[S, white, { fontSize: 11, color: '#ffffffaa' }]}>{n}</Text>
          </View>))}
      </View>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: '#ffffff26', flexDirection: 'row-reverse', marginTop: 14 }}><View style={{ height: 8, borderRadius: 4, backgroundColor: C.gold, width: done * 100 + '%' }} /></View>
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
  const [world, setWorld] = useState([]);
  const [searching, setSearching] = useState(false);
  useEffect(() => {
    const q = cityQ.trim();
    setWorld([]); setSearching(false);
    if (q.length < 3) return;
    let live = true;
    setSearching(true);
    const id = setTimeout(() => {
      getJson(`https://geocoding-api.open-meteo.com/v1/search?count=10&language=${data.lang || 'ar'}&name=${encodeURIComponent(q)}`)
        .then((r) => live && setWorld(r.results || [])).catch(() => {}).finally(() => live && setSearching(false));
    }, 450);
    return () => { live = false; clearTimeout(id); };
  }, [cityQ]);
  const choose = (p) => { setData((d) => ({ ...d, place: p })); setCityQ(''); setSheet(null); };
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
    if (!p || data.muted?.[p[0]] || played.current === day + p[0]) return;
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
  useEffect(() => {
    if (N && t) notify(place, method, { adhan: !!data.notif, remind: !!data.remind, voice: soundKey(voice), fajr: data.fajr !== false, pre: data.pre || 0, muted: data.muted || {} }).catch(() => say('تعذر تفعيل الإشعار', 'قد تحتاج إلى نسخة APK بدل Expo Go.'));
  }, [data.notif, data.remind, data.pre, JSON.stringify(data.muted), t, place.name, data.lang, voice, data.fajr]);
  useEffect(() => {
    if (Live && t) showLive(place, method, data.live !== false).catch(() => {});
  }, [data.live, t, place.name, data.lang]);
  const label = (x) => <Text style={[T, { fontFamily: FB, marginTop: 20, marginBottom: 10 }]}>{x}</Text>;
  const wrap = { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
      <Countdown t={t} hijri={t ? times.hijri : ''} place={place.name} />
      {!!error && <Pressable onPress={() => setRetry(retry + 1)}><Text style={[S, { textAlign: 'center', marginTop: 12 }]}>{error} اضغط لإعادة المحاولة.</Text></Pressable>}
      {t && <View style={{ marginTop: 14, gap: 8 }}>
        {PRAYERS.map((p) => { const on = p === next, past = mins(t[p[0]]) <= minute && !on, muted = data.muted?.[p[0]]; return (
          <View key={p[0]} style={[ROW, { padding: 12, borderRadius: 24, backgroundColor: on ? C.line : C.card, borderWidth: on ? 2 : 1, borderColor: on ? C.gold : C.line, opacity: past ? 0.55 : 1 }]}>
            <View style={{ width: 46, height: 46, borderRadius: 16, backgroundColor: on ? C.gold : C.bg, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={p[2]} size={22} color={on ? C.on : C.gold} /></View>
            <View style={{ flex: 1 }}>
              <Text style={[T, { fontFamily: FB, fontSize: 17 }]}>{p[1]}</Text>
              {(on || past) && <Text style={[S, { fontSize: 11, color: on ? C.gold : C.sub }]}>{on ? 'الصلاة القادمة' : 'مضى وقتها'}</Text>}
            </View>
            <Text style={[T, { fontFamily: FB, fontSize: 21 }]}>{t[p[0]].slice(0, 5)}</Text>
            <Btn label="إسكات أو تفعيل" size={22} color={muted ? C.sub : C.gold} icon={muted ? 'notifications-off-outline' : 'notifications'} onPress={() => setData((d) => ({ ...d, muted: { ...d.muted, [p[0]]: !d.muted?.[p[0]] } }))} />
          </View>); })}
        {!!t.Sunrise && <Text style={[S, { textAlign: 'center' }]}>الشروق: {t.Sunrise.slice(0, 5)}</Text>}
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
        <SearchBar value={cityQ} onChange={setCityQ} placeholder="ابحث عن أي مدينة في العالم" />
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {Loc && <Pressable onPress={locate} style={({ pressed }) => [ROW, { padding: 16, marginBottom: 14, borderRadius: 26, backgroundColor: C.hero, opacity: pressed ? 0.6 : 1 }]}>
            <Ionicons name="navigate-circle" size={42} color="#fff" />
            <View style={{ flex: 1 }}><Text style={[T, { color: '#fff', fontFamily: FB }]}>استعمال موقعي الحالي</Text><Text style={[S, { color: '#ffffffcc' }]}>{place.gps ? place.name : 'أدق المواقيت واتجاه القبلة'}</Text></View>
            {!!place.gps && <Ionicons name="checkmark-circle" size={24} color="#fff" />}
          </Pressable>}
          {searching && <ActivityIndicator color={C.gold} style={{ marginBottom: 10 }} />}
          {world.map((c) => <Option key={c.id} icon="earth" title={c.name} sub={[c.admin1, c.country].filter(Boolean).join('، ')} onPress={() => choose({ name: c.name, lat: +c.latitude.toFixed(2), lon: +c.longitude.toFixed(2) })} />)}
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 }}>
            {CITIES.filter(([n]) => norm(n).includes(norm(cityQ))).map(([name, lat, lon]) => { const on = !place.gps && place.name === name; return (
              <Pressable key={name} onPress={() => choose({ name, lat, lon })} style={{ width: '48.5%', minHeight: 54, justifyContent: 'center', padding: 10, borderRadius: 18, backgroundColor: on ? C.gold : C.card, borderWidth: 1, borderColor: on ? C.gold : C.line }}>
                <Text style={[T, { textAlign: 'center', fontSize: 14, color: on ? C.on : C.text }]}>{name}</Text>
              </Pressable>); })}
          </View>
        </ScrollView>
      </Sheet>
      <Sheet visible={sheet === 'voice'} title="اختر الأذان" onClose={() => { player.pause(); setSheet(null); }}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {[['أصوات مدمجة (تعمل دون إنترنت)', VOICES.filter((v) => LOCAL[v[0]]).concat([['fajr', LOCAL.fajr[1]]])], ['أصوات عبر الإنترنت', VOICES.filter((v) => !LOCAL[v[0]])]].map(([head, items]) => (
            <View key={head}>
              <Text style={[T, { fontFamily: FB, marginTop: 8, marginBottom: 10 }]}>{head}</Text>
              {items.map(([id, n]) => {
                const current = preview === id, playing = status.playing && current;
                return <View key={id}>
                  <Option icon={playing ? 'volume-high' : LOCAL[id] ? 'notifications' : 'cloud-outline'} title={n} sub={id === 'fajr' ? 'للاستماع: يُستعمل تلقائياً في الفجر' : ''} on={voice === id} onPress={() => (id === 'fajr' ? sound(id) : setData((d) => ({ ...d, voice: id })))}
                    end={current && status.isBuffering ? <ActivityIndicator color={C.gold} /> : <Btn label="استماع" icon={playing ? 'pause-circle' : 'play-circle'} size={36} color={C.gold} onPress={() => (playing ? player.pause() : sound(id))} />} />
                  {playing && <View style={{ height: 4, borderRadius: 2, backgroundColor: C.line, flexDirection: 'row-reverse', marginTop: -4, marginBottom: 10, marginHorizontal: 14 }}><View style={{ height: 4, borderRadius: 2, backgroundColor: C.gold, width: (status.duration ? Math.min(100, (status.currentTime / status.duration) * 100) : 0) + '%' }} /></View>}
                </View>;
              })}
            </View>))}
          <Text style={[S, { marginVertical: 8 }]}>تنبيه الأذان والتطبيق مغلق يستعمل الأصوات المدمجة فقط. عند اختيار صوت آخر يُسمع أذان الحرم المكي.</Text>
          <SearchBar value={data.adhanUrl || ''} onChange={(u) => setData((d) => ({ ...d, adhanUrl: u.trim() }))} placeholder="رابط mp3 لأذان آخر (https://...)" />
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
          {N && toggle('book', '#2e5c9c', 'تذكيرات الأذكار وسورة الكهف', 'الصباح والمساء ويوم الجمعة', !!data.remind, (v) => set({ remind: v }))}
          {N && <View style={{ marginTop: 8 }}><Text style={[S, { marginBottom: 6 }]}>تنبيه قبل الصلاة (يحتاج تفعيل تنبيه الأذان)</Text><Segment value={data.pre || 0} onChange={(pre) => set({ pre })} items={[[0, 'بدون'], [5, '5'], [10, '10'], [15, '15']]} /></View>}
          {N && <View style={{ marginTop: 8 }}><Chip icon="play" text="جرب إشعار الأذان" onPress={() => testAdhan(data.voice || 'makkah').catch(() => say('تعذر تفعيل الإشعار', 'قد تحتاج إلى نسخة APK بدل Expo Go.'))} /></View>}
        </View>

        {head('apps', 'الويدجت والتخزين')}
        <View style={card}>
          {toggle('save', '#8c3b52', 'حفظ السور المسموعة', 'باش تسمعها من بعد بلا إنترنت', data.keep !== false, (v) => set({ keep: v }))}
          {Live && <View style={{ marginTop: 8 }}><Chip icon="add-circle" text="أضف الويدجت للشاشة الرئيسية" onPress={() => { if (!Live.pin()) say('الويدجت', 'اضغط مطولاً على الشاشة الرئيسية واختر ويدجت تلاوة.'); }} /></View>}
          {Live?.pinQuran && <View style={{ marginTop: 8 }}><Chip icon="headset" text="أضف ويدجت القرآن" onPress={() => { if (!Live.pinQuran()) say('الويدجت', 'اضغط مطولاً على الشاشة الرئيسية واختر ويدجت تلاوة.'); }} /></View>}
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

const SurahRow = React.memo(function SurahRow({ k, on, liked, saved, pct, removable, offline, api }) {
  const i = info(k);
  return (
    <Pressable onPress={() => api.current.play(k)} style={({ pressed }) => [ROW, { padding: 12, marginBottom: 8, borderRadius: 20, backgroundColor: on ? C.line : C.card, borderWidth: saved ? 1.5 : 1, borderColor: on ? C.gold : saved ? C.gold + '80' : 'transparent', opacity: pressed ? 0.6 : 1, overflow: 'hidden' }]}>
      {saved && <View style={{ position: 'absolute', top: 0, bottom: 0, right: 0, left: 0, backgroundColor: C.gold + '14' }} />}
      {saved && <View style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: 5, backgroundColor: C.gold }} />}
      <View style={{ width: 46, height: 46, borderRadius: 16, backgroundColor: on ? C.gold : C.line, alignItems: 'center', justifyContent: 'center' }}><Text style={[T, { textAlign: 'center', fontFamily: FB, color: on ? C.on : C.gold }]}>{i.n}</Text></View>
      <View style={{ flex: 1 }}><Text style={[T, { fontFamily: FQ, fontSize: 21, color: on ? C.gold : C.text }]}>{i.name}</Text><Text style={S}>{AYAT[i.n - 1]} آية، {i.r.name}</Text>{saved && <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 4, alignSelf: 'flex-end', marginTop: 4, paddingHorizontal: 8, borderRadius: 10, backgroundColor: C.gold }}><Ionicons name="checkmark-done" size={12} color={C.on} /><Text style={[S, { fontSize: 10, color: C.on }]}>محمّلة</Text></View>}{removable && <Text style={[S, { fontSize: 11, color: C.gold }]}>{offline ? 'بدون إنترنت' : 'تحتاج إنترنت'}</Text>}</View>
      <Btn label="المفضلة" size={22} icon={liked ? 'heart' : 'heart-outline'} color={liked ? C.gold : C.sub} onPress={() => api.current.fav(k)} />
      {pct !== undefined ? (
        <Pressable accessibilityLabel="إلغاء التحميل" hitSlop={8} onPress={() => api.current.download(k)} style={{ minWidth: 44, alignItems: 'center' }}>
          <Ionicons name="close-circle" size={22} color="#e5484d" />
          <Text style={[S, { textAlign: 'center', fontSize: 11, color: C.gold }]}>{pct}%</Text>
        </Pressable>
      ) : <Btn label="تحميل" size={22} icon={saved ? (removable ? 'checkmark-circle' : 'trash-outline') : 'cloud-download-outline'} color={saved ? (removable ? C.gold : '#e5484d') : C.sub} onPress={() => api.current.download(k)} />}
      {removable && <Btn label="إزالة من القائمة" size={22} icon="trash-outline" color={C.sub} onPress={() => api.current.removeHeard(k)} />}
      {pct !== undefined && <View style={{ position: 'absolute', bottom: 0, right: 0, height: 3, backgroundColor: C.gold, width: pct + '%' }} />}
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

// خرزات على شكل دائرة: للسبحة والورد
function Ring({ size, total, filled, dot, children }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {Array.from({ length: total }, (_, i) => { const a = (i / total) * 2 * Math.PI, r = size / 2 - dot / 2; return <View key={i} style={{ position: 'absolute', width: dot, height: dot, borderRadius: dot / 2, left: size / 2 - r * Math.sin(a) - dot / 2, top: size / 2 - r * Math.cos(a) - dot / 2, backgroundColor: i < filled ? C.gold : C.line }} />; })}
      {children}
    </View>
  );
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
  const player = useAudioPlayer(null, { updateInterval: 250 });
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
  const [data, setData] = useState({ favs: [], downs: [], heard: [], last: null, repeat: false, pos: 0 });
  const [prog, setProg] = useState({});
  const [bulk, setBulk] = useState(null);
  const dl = useRef({});
  const stopBulk = useRef(false);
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
    if (FS && localFile(k).exists) uri = localFile(k).uri;
    else if (FS && data.keep !== false) fetchFile(k).catch(() => {});
    resumeAt.current = from;
    player.replace({ uri });
    player.play();
    if (Platform.OS !== 'web') try { player.setActiveForLockScreen(true, { title: 'سورة ' + i.name, artist: i.r.name }, { showSeekForward: true, showSeekBackward: true }); } catch (e) {}
    setTrack(k);
    setData((d) => {
      const heard = [k, ...(d.heard || []).filter((v) => v !== k)];
      heard.slice(100).forEach((old) => { if (!d.downs.includes(old)) removeFile(old); });
      return { ...d, last: k, pos: from, heard: heard.slice(0, 100) };
    });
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

  const removeFile = (k) => { if (!FS) return; try { const f = localFile(k); if (f.exists) f.delete(); } catch (e) {} };
  // تحميل واحد لكل سورة، مع النسبة وإمكانية الإلغاء. الملف كيتحط فبلاصتو غير ملي يكمل
  const fetchFile = (k) => {
    if (dl.current[k]) return dl.current[k].promise;
    if (localFile(k).exists) return Promise.resolve(true);
    const ctl = new AbortController();
    const part = new FS.File(FS.Paths.document, k.replace(':', '_') + '.part');
    const show = (v) => setProg((p) => ({ ...p, [k]: v }));
    let last = 0;
    show(0);
    const promise = (async () => {
      try {
        await FS.File.downloadFileAsync(urlOf(k), part, { idempotent: true, signal: ctl.signal, onProgress: ({ bytesWritten, totalBytes }) => {
          const v = totalBytes > 0 ? Math.min(99, Math.floor((bytesWritten / totalBytes) * 100)) : 0;
          if (v >= last + 3 && !ctl.signal.aborted) { last = v; show(v); }
        } });
        if (ctl.signal.aborted) throw new Error();
        await part.move(localFile(k));
        return true;
      } catch (e) {
        try { const f = new FS.File(FS.Paths.document, k.replace(':', '_') + '.part'); if (f.exists) f.delete(); } catch (x) {}
        if (ctl.signal.aborted) return false;
        throw e;
      } finally {
        delete dl.current[k];
        setProg((p) => { const rest = { ...p }; delete rest[k]; return rest; });
      }
    })();
    dl.current[k] = { ctl, promise };
    return promise;
  };
  const cancel = (k) => dl.current[k]?.ctl.abort();
  const keepDown = (k) => setData((d) => (d.downs.includes(k) ? d : { ...d, downs: [...d.downs, k] }));
  const failed = () => say('لم يكتمل التحميل', 'تحقق من الإنترنت ومساحة الهاتف ثم أعد المحاولة.');

  const download = async (k) => {
    if (!FS) return say('التحميل غير متاح هنا', 'افتح التطبيق على هاتفك لتحميل السور.');
    if (dl.current[k]) return cancel(k);
    if (data.downs.includes(k)) {
      return say('حذف التحميل؟', 'سورة ' + info(k).name + '، ' + info(k).r.name, [{ text: 'إلغاء', style: 'cancel' }, { text: 'حذف', style: 'destructive', onPress: () => {
        if (!(data.heard || []).includes(k)) removeFile(k);
        setData((d) => ({ ...d, downs: d.downs.filter((v) => v !== k) }));
      } }]);
    }
    say('تحميل السورة؟', 'سورة ' + info(k).name + '، ' + info(k).r.name, [{ text: 'إلغاء', style: 'cancel' }, { text: 'تحميل', onPress: async () => {
      try { if (await fetchFile(k)) keepDown(k); } catch (e) { failed(); }
    } }], 'cloud-download');
  };
  const removeHeard = (k) => say('إزالة من السجل؟', 'سورة ' + info(k).name, [{ text: 'إلغاء', style: 'cancel' }, { text: 'حذف', style: 'destructive', onPress: () => {
    cancel(k);
    if (!data.downs.includes(k)) removeFile(k);
    setData((d) => ({ ...d, heard: d.heard.filter((v) => v !== k) }));
  } }]);
  const clearHeard = () => say('مسح سجل الاستماع؟', 'السور المحمّلة كتبقى.', [{ text: 'إلغاء', style: 'cancel' }, { text: 'حذف', style: 'destructive', onPress: () => {
    (data.heard || []).forEach((k) => { cancel(k); if (!data.downs.includes(k)) removeFile(k); });
    setData((d) => ({ ...d, heard: [] }));
  } }]);
  const startBulk = async (r) => {
    stopBulk.current = false;
    for (let n = 1; n <= 114 && !stopBulk.current; n++) {
      const k = r + ':' + n;
      setBulk({ r, k, done: n - 1 });
      try {
        // إلا كان التحميل ديال هاد السورة تلغى بوحدو، نوقفو
        if (!(await fetchFile(k))) break;
        keepDown(k);
      } catch (e) { failed(); break; }
    }
    setBulk(null);
  };
  const downloadAll = () => {
    if (!FS) return say('التحميل غير متاح هنا', 'افتح التطبيق على هاتفك لتحميل السور.');
    if (bulk) return;
    say('تحميل المصحف كامل؟', 'الحجم يقدر يفوت 1 جيغا. الأحسن تستعمل Wi-Fi وتخلي التطبيق محلول.', [{ text: 'إلغاء', style: 'cancel' }, { text: 'تحميل', onPress: () => startBulk(reciter) }], 'cloud-download');
  };
  const cancelBulk = () => { stopBulk.current = true; if (bulk) cancel(bulk.k); };
  const bulkBar = bulk && (
    <View style={{ padding: 14, marginBottom: 12, borderRadius: 22, backgroundColor: C.card, borderWidth: 1, borderColor: C.gold }}>
      <View style={ROW}>
        <Ionicons name="cloud-download" size={22} color={C.gold} />
        <View style={{ flex: 1 }}><Text style={[T, { fontSize: 13 }]}>{rec(bulk.r).name}</Text><Text style={S}>{bulk.done} / 114 · {prog[bulk.k] || 0}%</Text></View>
        <Chip icon="close" text="إلغاء" onPress={cancelBulk} />
      </View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: C.line, flexDirection: 'row-reverse', marginTop: 10 }}><View style={{ height: 6, borderRadius: 3, backgroundColor: C.gold, width: (bulk.done / 114) * 100 + '%' }} /></View>
    </View>
  );
  const api = useRef({});
  api.current = { play, fav, download, removeHeard };
  const row = ({ item: k }) => <SurahRow k={k} on={k === track} liked={data.favs.includes(k)} saved={data.downs.includes(k)} pct={prog[k]} theme={C} api={api} />;
  const heardRow = ({ item: k }) => <SurahRow k={k} on={k === track} liked={data.favs.includes(k)} saved={data.downs.includes(k)} pct={prog[k]} removable offline={!!FS && localFile(k).exists} theme={C} api={api} />;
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
      <Section icon="book" text="السور" sub="114 سورة">
        <Chip icon="cloud-download-outline" text="المصحف كامل" onPress={downloadAll} />
      </Section>
      {bulkBar}
      </>}
    </View>
  );

  const list = (items, header, empty, render = row) => (
    <FlatList data={items} keyExtractor={(k) => k} renderItem={render} ListHeaderComponent={header} initialNumToRender={8} windowSize={3} maxToRenderPerBatch={6} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }} ListEmptyComponent={<View style={{ marginTop: 40 }}>{typeof empty === 'string' ? <Text style={[S, { textAlign: 'center' }]}>{empty}</Text> : empty}</View>} />
  );
  const saved = data[tab] || [];
  const libIds = [...new Set(saved.map((k) => k.split(':')[0]))];
  const libFilter = libIds.includes(libRec) ? libRec : '';
  const libItems = libFilter ? saved.filter((k) => k.startsWith(libFilter + ':')) : saved;
  const size = useMemo(() => {
    let n = 0;
    if (FS) new Set([...data.downs, ...(data.heard || [])]).forEach((k) => { try { n += localFile(k).size || 0; } catch (e) {} });
    return (n / 1048576).toFixed(n ? 1 : 0);
  }, [data.downs, data.heard, Object.keys(prog).length]);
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
          {stat('time', (data.heard || []).length, 'سمعتها')}
          {stat('cloud-done', data.downs.length, 'التحميلات')}
          {stat('save', size, 'ميغا')}
        </View>
      </View>
      <Segment value={tab} onChange={(v) => { setTab(v); setLibRec(''); }} items={[['favs', 'المفضلة', 'heart'], ['heard', 'سمعتها', 'time'], ['downs', 'التحميلات', 'cloud-done']]} />
      {bulkBar}
      {tab === 'heard' && saved.length > 0 && <View style={{ alignItems: 'center', marginBottom: 12 }}><Pill text="مسح السجل" onPress={clearHeard} /></View>}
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
      <Star size={110} color={C.gold}><Ionicons name={tab === 'favs' ? 'heart-outline' : tab === 'heard' ? 'time-outline' : 'cloud-download-outline'} size={42} color={C.gold} /></Star>
      <Text style={[S, { textAlign: 'center' }]}>{tab === 'favs' ? 'اضغط القلب بجانب أي سورة لتظهر هنا.' : tab === 'heard' ? 'السور اللي تسمعها غادي تبان هنا.' : 'اضغط السحابة بجانب أي سورة لتحميلها.'}</Text>
      <Chip on icon="book" text="تصفح السور" onPress={() => go(HOME)} />
    </View>
  );
  const look = [data.favs, data.downs, data.heard, prog, bulk, data.dark, data.accent, data.lang, data.font, ready, width];
  const pages = {
    adhan: useMemo(() => (ready ? <Adhan data={data} setData={setData} quran={player} /> : null), [ready, data.place, data.method, data.voice, data.adhanOn, data.adhanUrl, data.fajr, data.live, data.remind, data.pre, data.muted, data.times, data.notif, data.dark, data.accent, data.lang, data.font]),
    home: useMemo(() => list(query ? found : all, homeHead, 'لا توجد سورة بهذا الاسم.'), [query, ...look, data.home, data.last, data.times, data.place, data.khatma, reciter, track, more, edit]),
    library: useMemo(() => (later ? list(libItems, libHead, libEmpty, tab === 'heard' ? heardRow : row) : null), [...look, track, tab, libRec, later, data.keep]),
  };

  const now = track && info(track);

  // السحب داخل شاشة الاستماع: لليمين = السورة التالية، لليسار = السابقة
  const slide = useRef(new Animated.Value(0)).current;
  const stepRef = useRef(step);
  stepRef.current = step;
  const swipe = useRef(PanResponder.create({
    onMoveShouldSetPanResponderCapture: (e, g) => Math.abs(g.dx) > 24 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
    onPanResponderTerminationRequest: () => false,
    onPanResponderMove: (e, g) => slide.setValue(g.dx * 0.5),
    onPanResponderRelease: (e, g) => {
      if (Math.abs(g.dx) > 70) { Vibration.vibrate(20); stepRef.current(g.dx > 0 ? 1 : -1); }
      Animated.spring(slide, { toValue: 0, useNativeDriver: true }).start();
    },
    onPanResponderTerminate: () => Animated.spring(slide, { toValue: 0, useNativeDriver: true }).start(),
  })).current;

  // ويدجت القرآن
  useEffect(() => {
    const k = track || data.last;
    if (ready && k) Live?.quran?.('سورة ' + info(k).name, info(k).r.name, !!status.playing);
  }, [ready, track, data.last, status.playing]);
  const widgetAction = useRef(null);
  widgetAction.current = (action) => {
    if (action !== 'toggle' && action !== 'next' && action !== 'prev') return;
    const by = action === 'next' ? 1 : action === 'prev' ? -1 : 0;
    if (track) return by ? step(by) : toggle();
    const [r, n] = (data.last || reciter + ':1').split(':');
    const m = Math.max(1, Math.min(114, +n + by));
    play(r + ':' + m, by ? 0 : data.pos);
  };
  useEffect(() => {
    if (!ready || !Live?.takeAction) return;
    const sub = Live.addListener('onQuranAction', (e) => widgetAction.current(e.action));
    widgetAction.current(Live.takeAction());
    return () => sub.remove();
  }, [ready]);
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
          <View style={{ flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: 10 }}>
            <Star size={46} color={C.gold}><View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="book" size={15} color={C.on} /></View></Star>
            <View>
              <RNText style={{ fontFamily: 'ArefRuqaa_700Bold', fontSize: 30, lineHeight: 42, color: C.gold, textAlign: 'right' }}>تلاوة</RNText>
              <RNText style={{ fontFamily: 'Tajawal_500Medium', fontSize: 12, letterSpacing: 3, color: C.sub, textAlign: 'right', marginTop: -6 }}>Tilawah</RNText>
            </View>
          </View>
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
      {verses === 'home' && <Verses surah={vk.n} url={vk.r.url} time={track ? status.currentTime || 0 : 0} duration={track ? status.duration || 0 : 0} playing={status.playing} onToggle={track ? toggle : () => play(vKey)} onSeek={(v) => track && player.seekTo(v)} onClose={() => setVerses(false)} />}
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
            <Animated.View {...swipe.panHandlers} style={{ transform: [{ translateX: slide }] }}>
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
              <Text style={[S, { color: '#ffffff99', textAlign: 'center', fontSize: 11, marginTop: 6 }]}>اسحب يميناً للسورة التالية، ويساراً للسابقة</Text>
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
                {action(data.downs.includes(track) ? 'checkmark-circle' : prog[track] !== undefined ? 'close-circle' : 'cloud-download-outline', prog[track] !== undefined ? prog[track] + '% إلغاء' : 'تحميل', data.downs.includes(track), () => download(track))}
                {action('book-outline', 'عرض الآيات', false, () => setVerses('player'))}
              </View>
              <View style={[ROW, { marginTop: 12, padding: 10, gap: 8, borderRadius: 24, backgroundColor: C.card }]}>
                <Ionicons name="moon" size={20} color={C.gold} />
                <Text style={[S, { flex: 1 }]}>النوم</Text>
                {SLEEPS.map((m) => <Pressable key={m} onPress={() => setSleep({ m, at: m ? Date.now() + m * 60000 : 0 })} style={{ minWidth: 44, alignItems: 'center', paddingVertical: 7, paddingHorizontal: 10, borderRadius: 16, backgroundColor: sleep.m === m ? C.gold : C.line }}><Text style={[S, { color: sleep.m === m ? C.on : C.text }]}>{m ? String(m) : '✕'}</Text></Pressable>)}
              </View>
              <LiveAyah player={player} live surah={now.n} url={now.r.url} onAll={() => setVerses('player')} />
              {verses === 'player' && <Verses surah={now.n} url={now.r.url} time={status.currentTime || 0} duration={status.duration || 0} playing={status.playing} onToggle={toggle} onSeek={(v) => player.seekTo(v)} onClose={() => setVerses(false)} />}
            </View>
            </Animated.View>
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
  return <SafeAreaProvider><Guard><Main /><Dialog /></Guard></SafeAreaProvider>;
}
