import { getEntityTypeHumanReadable  } from '@/plugins/europeana/entity';
import { getLabelledSlug } from '@/plugins/europeana/utils.js';
import { BASE_URL as EUROPEANA_DATA_URL } from '@/plugins/europeana/data';

export const collectionLinkGen = ({ id, pathMatch, prefLabel }) => {
  const uriMatch = id?.match(`^${EUROPEANA_DATA_URL}/([^/]+)/(.+)$`);
  if (!uriMatch) {
    return null;
  }

  if (!pathMatch) {
    if (prefLabel?.en) {
      pathMatch = getLabelledSlug(id, prefLabel.en);
    } else {
      pathMatch = uriMatch[2];
    }
  }

  return {
    name: 'collections-type-all', params: {
      type: getEntityTypeHumanReadable(uriMatch[1]),
      pathMatch
    }
  };
};
