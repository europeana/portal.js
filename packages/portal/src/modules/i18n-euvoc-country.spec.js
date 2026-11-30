import i18nEuvocCountryModule from './i18n-euvoc-country';

jest.mock('@europeana/i18n-euvoc-country', () => ({
  LANGUAGE_CODES: ['en', 'fr', 'de'],
  COUNTRY_CODES: ['BEL', 'DEU', 'FRA'],
  I18N_EUVOC_COUNTRY: {
    en: {
      BEL: 'Belgium',
      DEU: 'Germany',
      FRA: 'France'
    },
    fr: {
      BEL: 'Belgique',
      DEU: 'Allemagne',
      FRA: 'France'
    },
    de: {
      BEL: 'Belgien',
      DEU: 'Deutschland',
      FRA: 'Frankreich'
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

  it('pushes localized country messages keyed by English country labels for every language', async() => {
    i18nEuvocCountryModule.call(context);

    const [, extendMessagesHandler] = hookMock.mock.calls[0];
    const messages = [{ en: { existing: 'Message' } }];

    await extendMessagesHandler(messages);

    expect(messages).toHaveLength(2);
    expect(messages[1]).toEqual({
      en: {
        countries: {
          Belgium: 'Belgium',
          Germany: 'Germany',
          France: 'France'
        }
      },
      fr: {
        countries: {
          Belgium: 'Belgique',
          Germany: 'Allemagne',
          France: 'France'
        }
      },
      de: {
        countries: {
          Belgium: 'Belgien',
          Germany: 'Deutschland',
          France: 'Frankreich'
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
