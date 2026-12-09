<template>
  <b-container
    data-qa="search interface"
    class="search-page-container side-filters-enabled"
  >
    <b-row
      class="flex-row flex-nowrap"
    >
      <b-col
        class="col-results"
      >
        <client-only>
          <transition
            name="fade"
          >
            <SearchQueryBuilder
              v-show="showAdvancedSearch"
              id="search-query-builder"
              ref="queryBuilder"
              tabindex="0"
              class="d-none mb-3"
              :class="{'d-lg-block': showAdvancedSearch}"
              @show="(show) => showAdvancedSearch = show"
            />
          </transition>
        </client-only>
        <ErrorMessage
          v-if="$fetchState.error"
          :error="$fetchState.error"
          :full-height="false"
          :show-message="showErrorMessage"
          title-tag="h2"
        />
        <b-row v-else>
          <ItemPreviewInterface
            :items="results"
            :hits="hits"
            :loading="$fetchState.pending"
            :max-results="1000"
            :per-page="perPage"
            :show-pins="showPins"
            :total="totalResults"
            :on-aux-click-card="onClickItem"
            :on-click-card="onClickItem"
            class="w-100 mb-3"
            @drawn="handleResultsDrawn"
          >
            <template #heading>
              <SearchResultsContext
                :total-results="totalResults"
                :query="query"
                class="mr-auto"
              />
            </template>
            <template #search-options>
              <SearchMultilingualButton
                v-if="translateSearchForCurrentLocale"
                v-model="translate"
                @input="handleMultilingualButtonInput"
              />
            </template>
            <template
              #no-more-items
            >
              <p data-qa="warning notice">
                {{ $t('noMoreResults') }}
              </p>
            </template>
            <template
              #no-items
            >
              <ErrorMessage
                :error="{ code: 'searchResultsNotFound', i18n: $t('errorMessage.searchResultsNotFound') }"
                :full-height="false"
                :show-message="false"
                title-tag="h2"
              />
            </template>
            <template #card-group-header>
              <slot name="card-group-header" />
            </template>
            <template
              v-if="page === 1"
              #card-group-related-galleries
            >
              <slot
                name="card-group-related-galleries"
              />
            </template>
            <template
              v-if="page === 1"
              #card-group-related-collections
            >
              <slot
                name="card-group-related-collections"
              />
            </template>
            <template
              v-if="lastAvailablePage"
              #footer
            >
              <InfoMessage>
                {{ $t('search.results.limitWarning') }}
              </InfoMessage>
            </template>
          </ItemPreviewInterface>
        </b-row>
        <slot
          v-if="page === 1"
          name="after-results"
        />
      </b-col>
      <SearchSidebar
        :advanced-search-query-count="advancedSearchQueryCount"
        :show-advanced-search="showAdvancedSearch"
        @showAdvancedSearch="(val) => showAdvancedSearch = val"
        @focusQueryBuilder="$refs.queryBuilder?.$el.focus();"
      >
        <SearchFilters
          :route="route"
          :collection="collection"
          :api-params="apiParams"
          :api-options="apiOptions"
          :user-params="userParams"
        />
      </SearchSidebar>
    </b-row>
  </b-container>
</template>

<script>
  import { computed } from 'vue';
  import ClientOnly from 'vue-client-only';
  import merge from 'deepmerge';
  import isEqual from 'lodash/isEqual.js';
  import isUndefined from 'lodash/isUndefined.js';
  import omitBy from 'lodash/omitBy.js';
  import uniq from 'lodash/uniq.js';

  import ItemPreviewInterface from '@/components/item/ItemPreviewInterface'; // Sorted before InfoMessage to prevent Conflicting CSS sorting warning
  import InfoMessage from '../generic/InfoMessage';
  import SearchFilters from './SearchFilters';
  import SearchSidebar from './SearchSidebar';

  import SearchMultilingualButton from './SearchMultilingualButton.vue';
  import { useAdvancedSearch } from '@/composables/advancedSearch.js';
  import useScrollTo from '@/composables/scrollTo.js';
  import { useSelectedItems } from '@/composables/selectedItems.js';
  import { addContentTierFilter, filtersFromQf } from '@/plugins/europeana/search';
  import { ENTITY_LOOKUP_FIELDS } from '@/utils/europeana/advancedSearch.js';
  import { useElasticApmReporter } from '@/composables/elasticApmReporter.js';
  import { useSwitchable } from '@/composables/switchable.js';
  import { name as SearchFormName } from './SearchForm.vue';

  export const name = 'SearchInterface';

  export default {
    name,

    components: {
      ClientOnly,
      ErrorMessage: () => import('../error/ErrorMessage'),
      SearchQueryBuilder: () => import('./SearchQueryBuilder'),
      SearchResultsContext: () => import('./SearchResultsContext'),
      InfoMessage,
      ItemPreviewInterface,
      SearchFilters,
      SearchMultilingualButton,
      SearchSidebar
    },

    provide() {
      return {
        itemRouteHash: computed(() => this.itemRouteHash),
        itemRouteQuery: computed(() => this.itemRouteQuery)
      };
    },

    props: {
      perPage: {
        type: Number,
        default: 24
      },
      route: {
        type: Object,
        default: () => ({ name: 'search' })
      },
      showPins: {
        type: Boolean,
        default: false
      },
      defaultParams: {
        type: Object,
        default: () => ({})
      }
    },

    setup() {
      const { queryFromRule, routeQuery: advancedSearchRouteQuery, rulesFromRouteQuery } = useAdvancedSearch();
      const { logApmTransaction } = useElasticApmReporter();
      const { scrollToSelector } = useScrollTo();
      const { clear: clearSelectedItems } = useSelectedItems();
      const selfSwitch = useSwitchable(name);
      const searchFormSwitch = useSwitchable(SearchFormName);

      return { advancedSearchRouteQuery, clearSelectedItems, logApmTransaction, queryFromRule, rulesFromRouteQuery, scrollToSelector, searchFormSwitch, selfSwitch };
    },

    data() {
      return {
        apiParams: {},
        hits: null,
        lastAvailablePage: null,
        paginationChanged: false,
        qasWithAddedEntityValue: [],
        results: [],
        showAdvancedSearch: false,
        totalResults: null,
        translate: false
      };
    },

    async fetch() {
      this.selfSwitch.on();

      // NOTE: this helps prevent lazy-loading issues when paginating in Chrome 103
      await this.$nextTick();
      process.client && this.scrollToSelector('#header');

      this.translate = Boolean(
        this.$auth.loggedIn &&
          this.translateSearchForCurrentLocale &&
          (this.$route.query.translate || this.$cookies?.get('multilingualSearch') === 'true')
      );

      // Remove cleared rules
      const qaRules = this.rulesFromRouteQuery();
      this.qasWithAddedEntityValue = this.qasWithAddedEntityValue.filter(qaWithEntity => {
        return qaRules.find(qa => isEqual(qa, qaWithEntity.qa));
      });

      const qasToLookUp = this.advancedSearchQueriesForEntityLookUp();

      if (qasToLookUp.length) {
        await this.addEntityValuesToAdvancedSearchFields(qasToLookUp);
      }

      this.deriveApiParams();

      try {
        await this.runSearch();
      } catch (error) {
        const paginationError = error.message.match(/It is not possible to paginate beyond the first (\d+)/);
        if (paginationError) {
          error.code = 'searchPaginationLimitExceeded';
          error.message = 'Pagination limit exceeded';
          this.$error(error, {
            tValues: { description: { limit: this.$i18n.n(Number(paginationError[1])) } }
          });
        } else {
          this.$error(error);
        }
      }
    },

    computed: {
      advancedSearchQueryCount() {
        return this.qa.length;
      },
      userParams() {
        return this.$route.query;
      },
      apiOptions() {
        const apiOptions = {};

        if (this.hasFulltextQa) {
          apiOptions.url = this.$apis.fulltext.baseURL;
        }

        if (this.translateLang) {
          apiOptions.translateLang = this.translateLang;
        }

        return apiOptions;
      },
      boost() {
        return this.userParams.boost;
      },
      qa() {
        return [].concat(this.userParams.qa || []);
      },
      qaes() {
        return this.qasWithAddedEntityValue
          .map((qaWithEntity) => qaWithEntity.qae)
          .filter((qae) => !!qae);
      },
      qf() {
        return [].concat(this.userParams.qf || []);
      },
      query() {
        return this.userParams.query;
      },
      reusability() {
        return this.userParams.reusability;
      },
      sort() {
        return this.userParams.sort;
      },
      page() {
        // This causes double jumps on pagination when using the > arrow, for some reason
        // return this.userParams.page;

        // This is a workaround
        return Number(this.$route.query.page || 1);
      },
      noResults() {
        return this.totalResults === 0 || !this.totalResults;
      },
      showErrorMessage() {
        return !(this.$fetchState.error?.code || this.$fetchState.error?.cause?.code) ||
          !('searchResultsNotFound' === this.$fetchState.error?.code ||
            'searchPaginationLimitExceeded' === this.$fetchState.error?.cause?.code);
      },
      collection() {
        return filtersFromQf(this.apiParams.qf).collection?.[0];
      },
      fulltextQas() {
        return this.qa
          .filter((rule) => rule.startsWith('fulltext:') || rule.startsWith('NOT fulltext:'));
      },
      hasFulltextQa() {
        return this.fulltextQas.length > 0;
      },
      itemRouteHash() {
        return this.itemRouteQuery ? '#search' : undefined;
      },
      itemRouteQuery() {
        if (this.advancedSearchRouteQuery) {
          const fulltext = this.rulesFromRouteQuery()
            .filter((rule) => (rule.field === 'fulltext') && (['contains', 'exact'].includes(rule.modifier)))
            .map((rule) => (rule.modifier === 'exact') ? `"${rule.term}"` : rule.term)
            .join(' ');
          return { fulltext };
        } else {
          return undefined;
        }
      },
      translateLang() {
        return this.translate ? this.$i18n.locale : null;
      },
      qasWithSelectedEntityValue() {
        return this.$store.state.search.qasWithSelectedEntityValue;
      },
      translateSearchForCurrentLocale() {
        return !['en', 'eu'].includes(this.$i18n.locale);
      }
    },

    watch: {
      // TODO: is boost still used?
      '$route.query.boost': 'handleSearchParamsChanged',
      '$route.query.page': 'handlePaginationChanged',
      '$route.query.qa': 'handleSearchParamsChanged',
      '$route.query.qf': 'watchRouteQueryQf',
      '$route.query.query': 'handleSearchParamsChanged',
      '$route.query.reusability': 'handleSearchParamsChanged',
      '$route.query.sort': 'handleSearchParamsChanged',
      '$route.query.translate': 'handleSearchParamsChanged'
    },

    mounted() {
      if (this.query) {
        this.searchFormSwitch.on();
      }
    },

    destroyed() {
      this.selfSwitch.off();
    },

    methods: {
      // NOTE: deliberately not computed, so that `apiParams` can be used by
      //       `onClickItem`
      // TODO: reduce cognitive complexity
      deriveApiParams() {
        const localParams = omitBy({
          boost: this.boost,
          qf: this.qf,
          query: this.query,
          reusability: this.reusability,
          sort: this.sort,
          page: this.page,
          profile: 'minimal',
          rows: this.perPage
        }, isUndefined);

        const params = merge(this.defaultParams, localParams);

        if (this.advancedSearchQueryCount > 0) {
          if (this.hasFulltextQa) {
            // If there are any advanced search full-text rules, then
            // any other query (from the simple search bar) is fielded to
            // `text` if not already fielded.
            if (params.query && !params.query.includes(':')) {
              params.query = `text:(${params.query})`;
            }

            params.query = this.fulltextQas.concat(params.query).filter(Boolean).join(' AND ');

            params.profile = `${params.profile},hits`;
          }

          const qasEnrichedWithEntities = [...this.qa];

          // When there are qa with entity look up, replace those qa with entity enriched value
          if (this.qaes.length) {
            this.qasWithAddedEntityValue.forEach((qaWithEntity) => {
              if (qaWithEntity.qae) {
                const indexOfQaToEnrich = qasEnrichedWithEntities.findIndex((qa) => isEqual(this.rulesFromRouteQuery(qa)[0], qaWithEntity.qa));

                qasEnrichedWithEntities.splice(indexOfQaToEnrich, 1, qaWithEntity.qae);
              }
            });
          }

          // All other advanced search rules are added to the query concatenated by AND.
          params.query = [params.query].concat(qasEnrichedWithEntities.filter((qa) => !this.fulltextQas.includes(qa))).filter(Boolean).join(' AND ');
        }

        params.qf = addContentTierFilter(params.qf);
        params.qf = uniq(params.qf);

        this.apiParams = params;
      },

      // NOTE: do not use computed properties here as they may change when the
      //       item is clicked
      onClickItem(identifier) {
        const rank = this.results.findIndex(item => item.id === identifier) + 1 +
          ((this.apiParams.page - 1) * this.apiParams.rows);
        this.recordSearchInteraction('click result', { 'search_result_rank': rank });
      },

      recordSearchInteraction(name, labels = {}) {
        for (const param of ['qf', 'query', 'reusability']) {
          if (this.apiParams[param]) {
            labels[`search_params_${param}`] = this.apiParams[param];
          }
        }
        labels['search_results_total'] = this.totalResults;

        this.logApmTransaction({
          name: `Search - ${name}`,
          labels
        });
      },

      async runSearch() {
        const response = await this.$apis.record.search(this.apiParams, this.apiOptions);

        this.hits = response.hits;
        this.lastAvailablePage = response.lastAvailablePage;
        this.results = response.items;
        this.totalResults = response.totalResults;

        if (process.server || this.$store.state.search.loggableInteraction) {
          this.recordSearchInteraction('fetch results');
          this.$store.commit('search/setLoggableInteraction', false);
        }
      },

      async handleMultilingualButtonInput(value) {
        this.translate = value;
        this.$cookies?.set('multilingualSearch', value);

        const redirect = this.localePath({
          ...this.route,
          query: {
            ...this.$route.query,
            page: 1,
            translate: value ? 'true' : undefined
          }
        });

        if (value && !this.$auth.loggedIn) {
          this.$keycloak.login({ redirect });
        } else {
          this.$router.push(redirect);
        }
      },

      handleSearchParamsChanged() {
        this.resetItemMultiSelect();
        this.$fetch();
      },

      handlePaginationChanged() {
        this.paginationChanged = true;
        this.handleSearchParamsChanged();
      },

      handleResultsDrawn(cardRefs) {
        if (this.paginationChanged) {
          // Move the focus to the first item
          const cardLink = cardRefs?.[0]?.$el?.getElementsByTagName('a')?.[0];
          cardLink?.focus();
          this.paginationChanged = false;
        }
      },

      watchRouteQueryQf(newVal, oldVal) {
        // Coerce into arrays, handling undefined
        const newVals = newVal ? [].concat(newVal) : [];
        const oldVals = oldVal ? [].concat(oldVal) : [];

        // Test that the values in the two arrays have in fact changed in their
        // contents, as the watch gets triggered by other changes to the route
        // which result in new array objects being constructed for qf, but having
        // the same contents.
        const addedVals = newVals.filter((val) => !oldVals.includes(val));
        const removedVals = oldVals.filter((val) => !newVals.includes(val));
        if (addedVals.length === 0 && removedVals.length === 0) {
          return;
        }

        this.handleSearchParamsChanged();
      },

      advancedSearchQueriesForEntityLookUp() {
        const qasToLookUp = this.rulesFromRouteQuery()
          .filter(query => {
            const fieldNeedsLookUp = ENTITY_LOOKUP_FIELDS.map(field => field?.name).includes(query?.field);
            const newQuery = !this.qasWithAddedEntityValue.find(qaWithEntity => isEqual(qaWithEntity.qa, query));

            return fieldNeedsLookUp && newQuery;
          });
        return qasToLookUp;
      },

      async lookupQaEntity(query) {
        const locale = this.$i18n.locale;
        let queryEqualsEntity;
        const text = query.term;

        // Check if term is selected and stored from the entity dropdown
        const queryHasSelectedEntity = this.qasWithSelectedEntityValue.find(queryWithSelectedEntity => queryWithSelectedEntity.qa === text);
        queryEqualsEntity = queryHasSelectedEntity;

        // Look up possible entity value for SSR or when no option selected, the qa might still match an entity
        if (!queryHasSelectedEntity) {
          const suggestions = await this.$apis.entity.suggest(text, {
            language: locale,
            // Only look up specific entity type as defined for the advanced search field
            type: query.suggestEntityType
          });

          queryEqualsEntity = suggestions.find(entity => entity.prefLabel[locale].toLowerCase() === text.toLowerCase());
        }

        if (queryEqualsEntity) {
          const qae = this.queryFromRule({ ...query, term: `((${query.term}) OR "${queryEqualsEntity.id}")` });

          return {
            qa: query,
            qae
          };
        } else {
          // save fields that do not match entity to prevent reattempt to find matching entitiy
          return {
            qa: query,
            qae: null
          };
        }
      },

      async addEntityValuesToAdvancedSearchFields(qas) {
        const fieldsWithEntityValues = await Promise.all(qas.map(this.lookupQaEntity));

        // Save the enriched queries to data prop (local store) to prevent repeated suggest requests
        if (fieldsWithEntityValues.length) {
          this.qasWithAddedEntityValue = this.qasWithAddedEntityValue.concat(fieldsWithEntityValues);
        }

        // Clean up the store to prevent accumulating outdated data
        this.$store.commit('search/setQasWithSelectedEntityValue', []);
      },

      resetItemMultiSelect() {
        this.clearSelectedItems();
      }
    }
  };
</script>

<style lang="scss" scoped>
@import '@europeana/style/scss/variables';
@import '@europeana/style/scss/transitions';

.search-page-container {
  max-width: none;
  padding-top: 0.875rem;

  @media (min-width: $bp-4k) {
    padding-top: 1.5rem;
  }
}

.col-results {
  min-width: 0;

  @media (min-width: $bp-xxxl) {
    padding-right: 4rem;
    padding-left: 4rem;
  }
}

.mb-3 {
  @media (min-width: $bp-4k) {
    margin-bottom: 1.5rem !important;
  }
}

::v-deep .container {
  @media (min-width: $bp-xxl) {
    max-width: calc(7 * $max-card-width);
  }
}

::v-deep .search-toggle {
  text-transform: uppercase;
  font-weight: 600;
  font-size: $font-size-small;
  padding: 0;

  @media (min-width: $bp-4k) {
    font-size: $font-size-small-4k;
  }

  &:hover,
  &:focus {
    text-decoration: none;
  }

  &::before {
    content: '+';
  }

  &.open::before {
    content: '-';
  }
}
</style>
