import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { LOCALES } from '../data/locales';

void i18n.use(initReactI18next).init({
  resources: LOCALES,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
