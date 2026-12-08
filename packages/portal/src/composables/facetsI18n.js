import themes from '@/utils/europeana/themes';
import { unescapeLuceneSpecials } from '@/plugins/europeana/utils';
import { mediaTypeLabel } from '@/utils/media/mediaTypeLabel.js';
import { useI18n } from './i18n.js';

const COUNTRY = 'COUNTRY';
const MIME_TYPE = 'MIME_TYPE';

export const useFacetsI18n = () => {
  const i18n = useI18n();

  const translateWithFallbackOrNull = (key, callback) => {
    let translation = null;

    // Needed because VueI18n's $te function does not take into account the fallback
    // locale, i.e. is always false if the active locale does not have the key.
    if (i18n.te(key)) {
      translation = callback(i18n.locale);
    } else if (i18n.locale !== i18n.fallbackLocale) {
      if (i18n.te(key, i18n.fallbackLocale)) {
        translation = callback(i18n.fallbackLocale);
      }
    }

    return translation;
  };

  // I18n function to localise into active locale if translation exists, else
  // into app fallback locale, else return null.
  const tNull = (key, values) => {
    return translateWithFallbackOrNull(key, (locale) => i18n.t(key, locale, values));
  };

  // I18n pluralisation function to localise into active locale if translation
  // exists, else into app fallback locale, else return null.
  const tcNull = (key, count, values) => {
    return translateWithFallbackOrNull(key, (locale) => i18n.tc(key, count, locale, values));
  };

  const tFacetKey = (facetName, key, { count = 1, collection = null } = {}) => {
    const facetNameKey = facetName.split('.')[0];

    if (collection) {
      const collectionLabel = tcNull(`collections.${collection}.facets.${facetNameKey}.${key}`, count);
      if (collectionLabel) {
        return collectionLabel;
      }
    }

    const genericLabel = tcNull(`facets.${facetNameKey}.${key}`, count);

    return genericLabel || facetNameKey;
  };

  const tFacetName = (facetName, { count = 1, collection = null } = {}) => {
    return tFacetKey(facetName, 'name', { count, collection });
  };

  const tFacetOption = (facetName, fieldValue, { escaped = false, collection = null } = {}) => {
    const selectedTheme = themes.find((theme) => theme.qf === collection);
    const themeSpecificFieldLabelPattern = (selectedTheme?.facets || []).find((facet) => facet.field === facetName)?.label;

    const genericLabel = () => {
      let fieldLabel = fieldValue;

      if (escaped) {
        fieldLabel = unescapeLuceneSpecials(fieldLabel.replace(/^"(.*)"$/, '$1'));
      }

      if (themeSpecificFieldLabelPattern) {
        fieldLabel = fieldLabel.replace(themeSpecificFieldLabelPattern, '');
      }

      const key = `facets.${facetName}.options.${fieldLabel}`;

      let fieldSpecificKey;
      if (facetName === COUNTRY) {
        fieldSpecificKey = `countries.${fieldLabel}`;
      }

      return tNull(fieldSpecificKey) || tNull(key) || fieldLabel;
    };

    const mimeTypeLabel = () => {
      const translated = genericLabel();
      if (translated !== fieldValue) {
        return translated;
      }

      return mediaTypeLabel(fieldValue);
    };

    return (facetName === MIME_TYPE) ? mimeTypeLabel() : genericLabel();
  };

  return {
    tFacetKey, tFacetName, tFacetOption
  };
};
