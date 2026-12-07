import { getPrefLanguage } from '@/utils/europeana/prefLang.js';

const edmDataProvider = (prefLabel) => {
  return {
    url: 'https://www.example.eu',
    value: {
      def: [{
        prefLabel
      }]
    }
  };
};

const edmProvider = (prefLabel) => {
  return {
    def: [{
      prefLabel
    }]
  };
};

describe('@/utils/europeana/prefLang', () => {
  describe('getPrefLanguage', () => {
    describe('when looking for (data) provider fields', () => {
      it('returns the native locale for data providers when definable', () => {
        const prefLabel = {
          en: 'English name',
          nl: 'Nederlandse naam'
        };

        const prefLanguage = getPrefLanguage('edmDataProvider', edmDataProvider(prefLabel));

        expect(prefLanguage).toBe('nl');
      });

      it('returns the native locale for providers when definable', () => {
        const prefLabel = {
          en: 'English name'
        };

        const prefLanguage = getPrefLanguage('edmProvider', edmProvider(prefLabel));

        expect(prefLanguage).toBe('en');
      });

      it('returns undefined when native locale not definable', () => {
        const prefLabel = {
          en: 'English name',
          nl: 'Nederlandse naam',
          fr: 'Nomme française'
        };

        const prefLanguage = getPrefLanguage('edmDataProvider', edmDataProvider(prefLabel));

        expect(prefLanguage).toBeUndefined();
      });

      it('returns undefined for other fields', () => {
        const prefLabel = {
          en: 'English title'
        };

        const prefLanguage = getPrefLanguage('dcTitle', edmProvider(prefLabel));

        expect(prefLanguage).toBeUndefined();
      });
    });
  });
});
