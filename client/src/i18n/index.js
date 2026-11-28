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

export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'ur', label: 'Urdu', native: 'اردو' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'as', label: 'Assamese', native: 'অসমীয়া' },
  { code: 'mai', label: 'Maithili', native: 'मैथिली' },
  { code: 'kok', label: 'Konkani', native: 'कोंकणी' },
];

function applyDocumentLanguage(language) {
  const code = (language || 'en').split('-')[0];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ur' ? 'rtl' : 'ltr';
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
