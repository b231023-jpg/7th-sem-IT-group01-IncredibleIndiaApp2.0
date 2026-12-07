import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import hi from './locales/hi.json';
import mr from './locales/mr.json';
import bn from './locales/bn.json';
import ta from './locales/ta.json';
import te from './locales/te.json';
import gu from './locales/gu.json';
import ur from './locales/ur.json';
import kn from './locales/kn.json';
import or from './locales/or.json';
import ml from './locales/ml.json';
import pa from './locales/pa.json';
import asAssamese from './locales/as.json';
import mai from './locales/mai.json';
import kok from './locales/kok.json';
import ne from './locales/ne.json';
import sa from './locales/sa.json';
import sd from './locales/sd.json';
import ks from './locales/ks.json';
import doi from './locales/doi.json';
import brx from './locales/brx.json';
import mni from './locales/mni.json';
import sat from './locales/sat.json';

export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English', script: 'Latin', direction: 'ltr', beta: false },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', script: 'Devanagari', direction: 'ltr', beta: false },
  { code: 'mr', label: 'Marathi', native: 'मराठी', script: 'Devanagari', direction: 'ltr', beta: false },
  { code: 'bn', label: 'Bengali', native: 'বাংলা', script: 'Bengali', direction: 'ltr', beta: false },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்', script: 'Tamil', direction: 'ltr', beta: false },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', script: 'Telugu', direction: 'ltr', beta: false },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી', script: 'Gujarati', direction: 'ltr', beta: false },
  { code: 'ur', label: 'Urdu', native: 'اردو', script: 'Nasta\'liq', direction: 'rtl', beta: false },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', script: 'Kannada', direction: 'ltr', beta: false },
  { code: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ', script: 'Odia', direction: 'ltr', beta: false },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം', script: 'Malayalam', direction: 'ltr', beta: false },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', script: 'Gurmukhi', direction: 'ltr', beta: false },
  { code: 'as', label: 'Assamese', native: 'অসমীয়া', script: 'Bengali', direction: 'ltr', beta: false },
  { code: 'mai', label: 'Maithili', native: 'मैथिली', script: 'Devanagari', direction: 'ltr', beta: false },
  { code: 'kok', label: 'Konkani', native: 'कोंकणी', script: 'Devanagari', direction: 'ltr', beta: false },
  { code: 'ne', label: 'Nepali', native: 'नेपाली', script: 'Devanagari', direction: 'ltr', beta: true },
  { code: 'sa', label: 'Sanskrit', native: 'संस्कृतम्', script: 'Devanagari', direction: 'ltr', beta: true },
  { code: 'sd', label: 'Sindhi', native: 'سنڌي', script: 'Nasta\'liq', direction: 'rtl', beta: true },
  { code: 'ks', label: 'Kashmiri', native: 'کشمیری', script: 'Nasta\'liq', direction: 'rtl', beta: true },
  { code: 'doi', label: 'Dogri', native: 'डोगरी', script: 'Devanagari', direction: 'ltr', beta: true },
  { code: 'brx', label: 'Bodo', native: 'बोड़ो', script: 'Ol Chiki', direction: 'ltr', beta: true },
  { code: 'mni', label: 'Manipuri', native: 'মৈতৈলোন', script: 'Meetei Mayek', direction: 'ltr', beta: true },
  { code: 'sat', label: 'Santali', native: 'ᱥᱟᱱᱛᱟᱲᱤ', script: 'Ol Chiki', direction: 'ltr', beta: true },
];

function applyDocumentLanguage(language) {
  const code = (language || 'en').split('-')[0];
  const lang = LANGUAGES.find((l) => l.code === code);
  document.documentElement.lang = code;
  document.documentElement.dir = lang?.direction || 'ltr';
}

i18n.on('languageChanged', applyDocumentLanguage);
i18n.on('initialized', () => applyDocumentLanguage(i18n.resolvedLanguage || i18n.language));

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      hi: { translation: hi },
      mr: { translation: mr },
      bn: { translation: bn },
      ta: { translation: ta },
      te: { translation: te },
      gu: { translation: gu },
      ur: { translation: ur },
      kn: { translation: kn },
      or: { translation: or },
      ml: { translation: ml },
      pa: { translation: pa },
      as: { translation: asAssamese },
      mai: { translation: mai },
      kok: { translation: kok },
      ne: { translation: ne },
      sa: { translation: sa },
      sd: { translation: sd },
      ks: { translation: ks },
      doi: { translation: doi },
      brx: { translation: brx },
      mni: { translation: mni },
      sat: { translation: sat },
    },
    fallbackLng: 'en',
    supportedLngs: LANGUAGES.map((language) => language.code),
    nonExplicitSupportedLngs: true,
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'ym_language',
      caches: ['localStorage'],
      lookupLocalStorageKey: 'ym_language',
    },
    interpolation: { escapeValue: false },
  });

applyDocumentLanguage(i18n.resolvedLanguage || i18n.language);

export default i18n;
