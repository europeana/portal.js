import { computed } from 'vue';
import { createLocalVue } from '@vue/test-utils';
import { shallowMountNuxt } from '@test/utils.js';

import { useAdvancedSearch } from './advancedSearch.js';
import { useRoute } from '@/composables/vueRouter.js';

jest.mock('@/composables/i18n.js');
jest.mock('@/composables/vueRouter.js');

const component = {
  template: '<div></div>',
  setup() {
    const {
      fieldLabel,
      findFieldByName,
      queryFromRule,
      routeQuery,
      routeQueryFromRules,
      ruleIsValid,
      rulesFromRouteQuery,
      ruleValidationsPass,
      ruleValidations
    } = useAdvancedSearch();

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
  }
};

const localVue = createLocalVue();

const factory = () => shallowMountNuxt(component, {
  localVue
});

describe('@/composables/advancedSearch', () => {
  describe('useAdvancedSearch', () => {
    describe('findFieldByName', () => {
      it('looks up the field based on the name attribute', () => {
        const wrapper = factory();

        const advancedSearchField = wrapper.vm.findFieldByName('proxy_dc_date');

        expect(advancedSearchField).toStrictEqual({ name: 'proxy_dc_date', type: 'string', suggestEntityType: 'timespan' });
      });
    });

    describe('fieldLabel', () => {
      it('translates "year" label for "YEAR" field', () => {
        const wrapper = factory();

        const fieldLabel = wrapper.vm.fieldLabel('YEAR');

        expect(fieldLabel).toBe('fieldLabels.default.year');
      });

      it('translates camel-cased field labels without proxy_ prefix for other fields', () => {
        const wrapper = factory();

        const fieldLabel = wrapper.vm.fieldLabel('proxy_dc_type');

        expect(fieldLabel).toBe('fieldLabels.default.dcType');
      });
    });

    describe('routeQueryFromRules', () => {
      it('constructs a new route from advanced search rules', () => {
        const rules = [
          { field: 'proxy_dc_title', modifier: 'contains', term: 'den haag' },
          { field: 'proxy_dc_type', modifier: 'doesNotContain', suggestEntityType: 'concept', term: 'photograph' }
        ];
        const route = {
          path: '/en/search',
          query: { query: 'bone', page: 2 }
        };
        useRoute.mockReturnValue(computed(() => route));
        const wrapper = factory();

        const routeQueryFromRules = wrapper.vm.routeQueryFromRules(rules);

        expect(routeQueryFromRules).toEqual({
          path: '/en/search',
          query: {
            page: 1,
            qa: [
              'proxy_dc_title:den\\ haag',
              '-proxy_dc_type:photograph'
            ],
            query: 'bone'
          }
        });
      });

      describe('when search rules are cleared', () => {
        it('deletes the advanced search query from the route', () => {
          const rules = [];
          const route = {
            path: '/en/search',
            query: {
              query: 'bone',
              page: 2,
              qa: [
                'proxy_dc_title:den\\ haag',
                '-proxy_dc_type:photograph'
              ]
            }
          };
          useRoute.mockReturnValue(computed(() => route));
          const wrapper = factory();

          const routeQueryFromRules = wrapper.vm.routeQueryFromRules(rules);

          expect(routeQueryFromRules).toEqual({
            path: '/en/search',
            query: {
              page: 1,
              query: 'bone'
            }
          });
        });
      });
    });

    describe('rulesFromRouteQuery', () => {
      it('extracts advanced search rules from route query, ignoring unknown', () => {
        const route = {
          query: {
            qa: [
              'proxy_dc_title:den\\ haag',
              '-proxy_dc_type:photograph',
              'proxy_dc_language:en',
              'fulltext:(europe)'
            ]
          }
        };
        useRoute.mockReturnValue(computed(() => route));
        const wrapper = factory();

        const rulesFromRouteQuery = wrapper.vm.rulesFromRouteQuery();

        expect(rulesFromRouteQuery).toEqual([
          { field: 'proxy_dc_title', modifier: 'contains', term: 'den haag' },
          { field: 'proxy_dc_type', modifier: 'doesNotContain', term: 'photograph' },
          { field: 'fulltext', modifier: 'contains', term: 'europe' }
        ]);
      });
    });

    describe('ruleIsValid', () => {
      describe('when none of the rule components have a value', () => {
        const rule = { field: null, modifier: null, term: null };

        it('is valid', () => {
          const wrapper = factory();

          const isValid = wrapper.vm.ruleIsValid(rule);

          expect(isValid).toBe(true);
        });
      });

      describe('when all of the rule components have a value', () => {
        const rule = { field: 'what', modifier: 'contains', term: 'fruit' };

        it('is valid', () => {
          const wrapper = factory();

          const isValid = wrapper.vm.ruleIsValid(rule);

          expect(isValid).toBe(true);
        });
      });

      describe('when only some of the rule components have a value', () => {
        const rule = { field: 'what', modifier: null, term: 'fruit' };

        it('is invalid', () => {
          const wrapper = factory();

          const isValid = wrapper.vm.ruleIsValid(rule);

          expect(isValid).toBe(false);
        });
      });
    });
  });
});
