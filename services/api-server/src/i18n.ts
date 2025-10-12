import i18n from 'i18next';
import Backend from 'i18next-fs-backend';
import path from 'path';

i18n
  .use(Backend)
  .init({
    lng: 'es', // Idioma por defecto
    fallbackLng: 'en', // Idioma de respaldo
    debug: process.env.NODE_ENV === 'development',
    backend: {
      loadPath: path.join(__dirname, '../locales/{{lng}}/{{ns}}.json'),
    },
    ns: ['translation'], // Namespace por defecto
    defaultNS: 'translation',
    preload: ['es', 'en'], // Cargar ambos idiomas al inicio
  });

export default i18n;

