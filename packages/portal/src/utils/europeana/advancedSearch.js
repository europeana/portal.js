import escapeRegExp from 'lodash-es/escapeRegExp';

export const FIELD_TYPE_FULLTEXT = 'fulltext';
export const FIELD_TYPE_STRING = 'string';
export const FIELD_TYPE_TEXT = 'text';
export const FIELD_TYPES = [FIELD_TYPE_FULLTEXT, FIELD_TYPE_STRING, FIELD_TYPE_TEXT];

export const FIELD_SUGGEST_AGENT = 'agent';
export const FIELD_SUGGEST_TIMESPAN = 'timespan';
export const FIELD_SUGGEST_CONCEPT = 'concept';
export const FIELD_SUGGEST_PLACE = 'place';

export const FIELDS = [
  { name: 'fulltext', type: FIELD_TYPE_FULLTEXT },
  { name: 'proxy_dc_contributor', type: FIELD_TYPE_TEXT, suggestEntityType: FIELD_SUGGEST_AGENT },
  { name: 'proxy_dc_coverage', type: FIELD_TYPE_STRING, suggestEntityType: FIELD_SUGGEST_PLACE },
  { name: 'proxy_dc_creator', type: FIELD_TYPE_TEXT, suggestEntityType: FIELD_SUGGEST_AGENT },
  { name: 'proxy_dc_date', type: FIELD_TYPE_STRING, suggestEntityType: FIELD_SUGGEST_TIMESPAN },
  { name: 'proxy_dc_description', type: FIELD_TYPE_TEXT },
  { name: 'proxy_dc_format', type: FIELD_TYPE_TEXT, suggestEntityType: FIELD_SUGGEST_CONCEPT },
  { name: 'proxy_dc_identifier', type: FIELD_TYPE_STRING },
  { name: 'proxy_dc_publisher', type: FIELD_TYPE_TEXT },
  { name: 'proxy_dc_rights', type: FIELD_TYPE_STRING },
  { name: 'proxy_dc_source', type: FIELD_TYPE_STRING },
  { name: 'proxy_dc_subject', type: FIELD_TYPE_TEXT, suggestEntityType: FIELD_SUGGEST_CONCEPT },
  { name: 'proxy_dc_title', type: FIELD_TYPE_TEXT },
  { name: 'proxy_dc_type', type: FIELD_TYPE_STRING, suggestEntityType: FIELD_SUGGEST_CONCEPT },
  { name: 'proxy_dcterms_alternative', type: FIELD_TYPE_STRING },
  { name: 'proxy_dcterms_created', type: FIELD_TYPE_STRING, suggestEntityType: FIELD_SUGGEST_TIMESPAN },
  { name: 'proxy_dcterms_hasPart', type: FIELD_TYPE_STRING },
  { name: 'proxy_dcterms_isPartOf', type: FIELD_TYPE_STRING },
  { name: 'proxy_dcterms_issued', type: FIELD_TYPE_STRING },
  { name: 'proxy_dcterms_medium', type: FIELD_TYPE_TEXT, suggestEntityType: FIELD_SUGGEST_CONCEPT },
  { name: 'proxy_dcterms_provenance', type: FIELD_TYPE_STRING },
  { name: 'proxy_dcterms_spatial', type: FIELD_TYPE_STRING, suggestEntityType: FIELD_SUGGEST_PLACE },
  { name: 'proxy_dcterms_temporal', type: FIELD_TYPE_STRING, suggestEntityType: FIELD_SUGGEST_TIMESPAN },
  { name: 'proxy_edm_currentLocation', type: FIELD_TYPE_STRING },
  { name: 'proxy_edm_hasMet', type: FIELD_TYPE_STRING },
  { name: 'proxy_edm_isRelatedTo', type: FIELD_TYPE_STRING },
  { name: 'what', type: FIELD_TYPE_TEXT, suggestEntityType: FIELD_SUGGEST_CONCEPT, aggregated: true },
  { name: 'when', type: FIELD_TYPE_TEXT, suggestEntityType: FIELD_SUGGEST_TIMESPAN, aggregated: true },
  { name: 'where', type: FIELD_TYPE_TEXT, suggestEntityType: FIELD_SUGGEST_PLACE, aggregated: true },
  { name: 'who', type: FIELD_TYPE_TEXT, suggestEntityType: FIELD_SUGGEST_AGENT, aggregated: true },
  { name: 'YEAR', type: FIELD_TYPE_STRING }
];

export const ENTITY_LOOKUP_FIELDS = FIELDS
  .filter((field) => field.suggestEntityType && !field.aggregated);

export const FIELD_NAMES = FIELDS.map((field) => field.name);

const modifierPatterns = (modifier) => {
  const patterns = {};

  for (const fieldType in modifier.query) {
    const pattern = escapeRegExp(modifier.query[fieldType])
      .replace('<field>', '(?<field>[^ ]+?)')
      .replace('<term>', '(?<term>.+?)');
    patterns[fieldType] = new RegExp(`^${pattern}$`);
  }

  return patterns;
};

export const MODIFIERS = [
  {
    name: 'exact',
    query: {
      [FIELD_TYPE_FULLTEXT]: '<field>:"<term>"'
    }
  },
  {
    name: 'contains',
    query: {
      [FIELD_TYPE_FULLTEXT]: '<field>:(<term>)',
      [FIELD_TYPE_STRING]: '<field>:<term>',
      [FIELD_TYPE_TEXT]: '<field>:<term>'
    }
  },
  {
    name: 'doesNotContain',
    query: {
      [FIELD_TYPE_FULLTEXT]: 'NOT <field>:(<term>)',
      [FIELD_TYPE_STRING]: '-<field>:<term>',
      [FIELD_TYPE_TEXT]: '-<field>:<term>'
    }
  }
].map((modifier) => {
  return {
    ...modifier,
    patterns: modifierPatterns(modifier)
  };
});

