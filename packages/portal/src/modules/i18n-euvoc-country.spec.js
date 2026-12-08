import i18nEuvocCountryModule from './i18n-euvoc-country';

jest.mock('@europeana/i18n-euvoc-country', () => ({
  LANGUAGE_CODES: ['en', 'fr', 'de'],
  COUNTRY_CODES: ['BEL', 'CZE', 'TUR', 'USA'],
  I18N_EUVOC_COUNTRY: {
    en: {
      BEL: 'Belgium',
      CZE: 'Czechia',
      TUR: 'Türkiye',
      USA: 'United States'
    },
    fr: {
      BEL: 'Belgique',
      CZE: 'Tchéquie',
      TUR: 'Türkiye',
      USA: 'États-Unis'
    },
    de: {
      BEL: 'Belgien',
      CZE: 'Tschechien',
      TUR: 'Türkiye',
      USA: 'Vereinigte Staaten'
    }
  }
}));

describe('i18n-euvoc-country Nuxt 2 module', () => {
  let hookMock;
  let context;

  beforeEach(() => {
    hookMock = jest.fn();
    context = {
      nuxt: {
        hook: hookMock
      }
    };
  });

  it('registers the i18n:extend-messages hook on the nuxt instance', () => {
    i18nEuvocCountryModule.call(context);

    expect(hookMock).toHaveBeenCalledTimes(1);
    expect(hookMock).toHaveBeenCalledWith(
      'i18n:extend-messages',
      expect.any(Function)
    );
  });

  it('pushes localized country messages and legacy override aliases for every language', async() => {
    i18nEuvocCountryModule.call(context);

    const [, extendMessagesHandler] = hookMock.mock.calls[0];
    const messages = [{ en: { existing: 'Message' } }];

    await extendMessagesHandler(messages);

    expect(messages).toHaveLength(2);
    expect(messages[1]).toEqual({
      en: {
        countries: {
          Belgium: 'Belgium',
          Czechia: 'Czechia',
          'Czech Republic': 'Czechia',
          Türkiye: 'Türkiye',
          Turkey: 'Türkiye',
          'United States': 'United States',
          'United States of America': 'United States'
        }
      },
      fr: {
        countries: {
          Belgium: 'Belgique',
          Czechia: 'Tchéquie',
          'Czech Republic': 'Tchéquie',
          Türkiye: 'Türkiye',
          Turkey: 'Türkiye',
          'United States': 'États-Unis',
          'United States of America': 'États-Unis'
        }
      },
      de: {
        countries: {
          Belgium: 'Belgien',
          Czechia: 'Tschechien',
          'Czech Republic': 'Tschechien',
          Türkiye: 'Türkiye',
          Turkey: 'Türkiye',
          'United States': 'Vereinigte Staaten',
          'United States of America': 'Vereinigte Staaten'
        }
      }
    });
  });

  it('preserves existing entries in the messages array', async() => {
    i18nEuvocCountryModule.call(context);

    const [, extendMessagesHandler] = hookMock.mock.calls[0];
    const initialEntry = { fr: { welcome: 'Bienvenue' } };
    const messages = [initialEntry];

    await extendMessagesHandler(messages);

    expect(messages[0]).toBe(initialEntry);
  });
});
