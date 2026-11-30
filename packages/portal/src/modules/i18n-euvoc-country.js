import { COUNTRY_CODES, I18N_EUVOC_COUNTRY, LANGUAGE_CODES } from '@europeana/i18n-euvoc-country';

const OVERRIDES = [
  { from: 'Czech Republic', to: 'Czechia' },
  { from: 'United States of America', to: 'United States' },
  { from: 'Turkey', to: 'Türkiye' }
];

export default function() {
  const { nuxt } = this;

  nuxt.hook('i18n:extend-messages', async(messages) => {
    const countryMessages = {};

    for (const lang of LANGUAGE_CODES) {
      countryMessages[lang] = { countries: {} };
      for (const countryCode of COUNTRY_CODES) {
        const englishLabel = I18N_EUVOC_COUNTRY.en[countryCode];
        countryMessages[lang].countries[englishLabel] = I18N_EUVOC_COUNTRY[lang][countryCode];

        for (const override of OVERRIDES.filter((item) => item.to === englishLabel)) {
          countryMessages[lang].countries[override.from] = I18N_EUVOC_COUNTRY[lang][countryCode];
        }
      }
    }

    messages.push(countryMessages);
  });
}
