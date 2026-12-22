import camelCase from 'lodash-es/camelCase';
import { computed } from 'vue';

import { useI18n } from './i18n.js';
import { useRoute } from './vueRouter.js';
import { FIELDS, MODIFIERS } from '@/utils/europeana/advancedSearch.js';
import { escapeLuceneSpecials, unescapeLuceneSpecials } from '@/plugins/europeana/utils.js';

const ROUTE_QUERY_KEY = 'qa';

const findFieldByName = (fieldName) => {
  return FIELDS.find((field) => field.name === fieldName);
};

export const useAdvancedSearch = () => {
  const i18n = useI18n();
  const route = useRoute();

  const routeQuery = computed(() => route.value.query[ROUTE_QUERY_KEY]);

  const fieldLabel = (fieldName, locale) => {
    const fieldKey = fieldName === 'YEAR' ? 'year' : camelCase(fieldName.replace('proxy_', ''));
    return i18n.t(`fieldLabels.default.${fieldKey}`, locale);
  };

  const queryFromRule = (rule, escaped) => {
    const field = findFieldByName(rule.field);
    const modifier = MODIFIERS.find((modifier) => modifier.name === rule.modifier);
    const escapedTerm = escapeLuceneSpecials(rule.term, { spaces: true });
    const term = escaped ? escapedTerm : rule.term;
    return modifier?.query[field.type].replace('<field>', field.name).replace('<term>', term);
  };

  const routeQueryFromRules = (rules) => {
    const qa = rules.map((rule) => queryFromRule(rule, true))
      .filter((qa) => !!qa);

    const newRouteQuery = { ...route.value.query, ...{ page: 1 } };

    if (qa.length) {
      newRouteQuery[ROUTE_QUERY_KEY] = qa;
    } else {
      delete newRouteQuery[ROUTE_QUERY_KEY];
    }

    return { ...route.value, query: newRouteQuery };
  };

  const ruleIsValid = (rule) => {
    return ruleValidationsPass(ruleValidations(rule));
  };

  const ruleValidationsPass = (validations) => {
    return Object.values(validations).every((validation) => validation.state);
  };

  // If any rule control has a value, all are required. If none have a value, the
  // rule will be ignored and none are required.
  const ruleValidations = (rule) => {
    const validations = {};

    const noRuleControlHasValue = !Object.values(rule).some((value) => !!value);
    for (const control in rule) {
      if (noRuleControlHasValue || rule[control]) {
        validations[control] = { state: true };
      } else {
        validations[control] = { state: false, text: i18n.t('statuses.required') };
      }
    }

    return validations;
  };

  const rulesFromRouteQuery = (routeQueryValue) => {
    return [].concat(routeQueryValue || routeQuery.value || []).map((qa) => {
      for (const modifier of MODIFIERS) {
        for (const fieldType in modifier.patterns) {
          const pattern = modifier.patterns[fieldType];
          const match = qa.match(pattern);
          const field = FIELDS.find((f) => f.name === match?.groups?.field);
          if (match?.groups && field) {
            return {
              field: field.name,
              modifier: modifier.name,
              term: unescapeLuceneSpecials(match.groups.term, { spaces: true })
            };
          }
        }
      }
      return null;
    }).filter(Boolean);
  };

  return {
    fieldLabel,
    findFieldByName,
    queryFromRule,
    routeQuery,
    routeQueryFromRules,
    ruleIsValid,
    rulesFromRouteQuery,
    ruleValidationsPass,
    ruleValidations
  };
};
