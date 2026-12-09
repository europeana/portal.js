<template>
  <div
    data-qa="search page"
    class="xxl-page"
  >
    <SearchInterface
      id="search-interface"
      :default-params="searchOverrides"
    >
      <template
        v-if="!!searchQuery"
        #card-group-related-galleries
      >
        <client-only>
          <RelatedGalleries
            :query="searchQuery"
            :overrides="relatedGalleries"
            data-qa="related galleries"
            @fetched="handleRelatedGalleriesFetched"
          />
        </client-only>
      </template>
      <template
        v-if="!!searchQuery"
        #card-group-related-collections
      >
        <client-only>
          <RelatedCollectionsCard
            :query="searchQuery"
            :overrides="relatedCollections"
            data-qa="related collections"
            @relatedFetched="handleRelatedCollectionsCardFetched"
          />
        </client-only>
      </template>
      <template
        v-if="!!searchQuery"
        #after-results
      >
        <client-only>
          <b-container class="px-0">
            <RelatedEditorial
              :query="searchQuery"
            />
          </b-container>
        </client-only>
      </template>
    </SearchInterface>
  </div>
</template>

<script>
  import { computed } from 'vue';
  import ClientOnly from 'vue-client-only';
  import SearchInterface from '@/components/search/SearchInterface';
  import { name as SearchFormName } from '@/components/search/SearchForm.vue';
  import pageMetaMixin from '@/mixins/pageMeta';
  import { useSwitchable } from '@/composables/switchable.js';

  export default {
    name: 'SearchPage',

    components: {
      ClientOnly,
      RelatedCollectionsCard: () => import('@/components/related/RelatedCollectionsCard'),
      RelatedEditorial: () => import('@/components/related/RelatedEditorial'),
      RelatedGalleries: () => import('@/components/related/RelatedGalleries'),
      SearchInterface
    },

    mixins: [pageMetaMixin],

    provide() {
      return {
        relatedCollectionsHasResults: computed(() => !!this.relatedCollections?.length),
        relatedGalleriesHasResults: computed(() => !!this.relatedGalleries?.length)
      };
    },

    async beforeRouteLeave(to, from, next) {
      // Leaving the search page closes the search bar.
      // TODO: why is this needed when it's never enabled by this page?
      // TODO: Re-evaluate when autosuggestions go straight to entity pages.
      this.searchFormSwitch.off();
      next();
    },

    setup() {
      const searchFormSwitch = useSwitchable(SearchFormName);

      return { searchFormSwitch };
    },

    data() {
      return {
        relatedCollections: null,
        relatedGalleries: null
      };
    },

    computed: {
      pageMeta() {
        return {
          title: this.searchQuery ? this.$t('searchResultsFor', [this.searchQuery]) : this.$t('search.title')
        };
      },
      searchQuery() {
        return this.$route.query.query;
      },
      searchOverrides() {
        const sort = 'score desc,contentTier desc,random_europeana asc,timestamp_update desc,europeana_id asc';
        return this.searchQuery ? {} : { sort };
      }
    },

    watch: {
      searchQuery() {
        this.relatedCollections = null;
        this.relatedGalleries = null;
      }
    },

    methods: {
      handleRelatedCollectionsCardFetched(relatedCollections) {
        this.relatedCollections = relatedCollections;
      },
      handleRelatedGalleriesFetched(relatedGalleries) {
        this.relatedGalleries = relatedGalleries;
      }
    }
  };
</script>

<style lang="scss" scoped>
@import '@europeana/style/scss/variables';

h1 {
  font-size: 1.875rem;
  font-weight: 300;
  line-height: 1.375;
  margin-bottom: 1rem;

  span {
    font-weight: 600;
  }
}
</style>
