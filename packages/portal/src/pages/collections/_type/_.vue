<template>
  <div
    data-qa="entity page"
    class="entity-page xxl-page"
  >
    <ErrorMessage
      v-if="$fetchState.error"
      data-qa="error message container"
      :error="$fetchState.error"
    />
    <div
      v-else
    >
      <SearchInterface
        v-if="!$fetchState.pending && !redirecting"
        :route="route"
        :show-content-tier-toggle="false"
        :show-pins="true"
        :default-params="searchOverrides"
      >
        <template
          v-if="entity"
          #card-group-header
        >
          <EntityHeader
            v-show="!hasUserQuery"
            :description="description"
            :title="title"
            :editable="editable"
            :entity="entity"
            @updated="handleUpdated"
          />
        </template>
        <template
          v-if="collectionType !== 'organisation'"
          #card-group-related-collections
        >
          <client-only>
            <EntityRelatedCollectionsCard
              :type="$route.params.type"
              :identifier="$route.params.pathMatch"
              :overrides="relatedCollections"
              data-qa="related entities"
              @entitiesFromUrisFetched="handleEntityRelatedCollectionsFetched"
            />
          </client-only>
        </template>
        <template
          #after-results
        >
          <client-only>
            <b-container class="px-0">
              <RelatedEditorial
                v-if="entity"
                :entity-uri="entity.id"
                :query="$route.query.query"
              />
            </b-container>
          </client-only>
        </template>
      </SearchInterface>
    </div>
  </div>
</template>

<script>
  import { computed } from 'vue';
  import pick from 'lodash/pick';
  import ClientOnly from 'vue-client-only';

  import SearchInterface from '@/components/search/SearchInterface';
  import { organizationEntityNativeName } from '@/utils/europeana/entities/organizations.js';
  import pageMetaMixin from '@/mixins/pageMeta';
  import { redirectToPrefPath } from '@/utils/redirect/redirectToPrefPath.js';

  import {
    getEntityTypeApi, getEntityUri, getEntityQuery, normalizeEntityId
  } from '@/plugins/europeana/entity';
  import { langMapValueForLocale } from  '@europeana/i18n';
  import { name as SearchFormName } from '@/components/search/SearchForm.vue';
  import { useSwitchable } from '@/composables/switchable.js';

  const FIELDS = [
    'id',
    'logo',
    'note',
    'description',
    'homepage',
    'prefLabel',
    'isShownBy',
    'hasAddress',
    'acronym',
    'type',
    'mbox',
    'heritageDomain',
    'providesSupportForMediaType',
    'geographicScope',
    'providesSupportForDataActivity',
    'providesCapacityBuildingActivity',
    'providesAudienceEngagementActivity',
    'aggregatesFrom',
    'isAggregatedBy'
  ];

  export default {
    name: 'CollectionPage',

    components: {
      ClientOnly,
      EntityHeader: () => import('@/components/entity/EntityHeader'),
      EntityRelatedCollectionsCard: () => import('@/components/entity/EntityRelatedCollectionsCard'),
      ErrorMessage: () => import('@/components/error/ErrorMessage'),
      RelatedEditorial: () => import('@/components/related/RelatedEditorial'),
      SearchInterface
    },

    mixins: [
      pageMetaMixin
    ],

    provide() {
      return {
        currentEntity: computed(() => this.entity),
        currentSet: computed(() => this.entityBestItemsSet),
        relatedCollectionsHasResults: computed(() => !!this.relatedCollections?.length)
      };
    },

    beforeRouteLeave(to, from, next) {
      if (to.matched[0].path !== `/${this.$i18n.locale}/search`) {
        // TODO: why is this needed when it's never enabled by this page?
        this.searchFormSwitch.off();
      }
      this.$store.commit('entity/setId', null); // needed to re-enable auto-suggest in header
      next();
    },

    setup() {
      const searchFormSwitch = useSwitchable(SearchFormName);

      return { searchFormSwitch };
    },

    data() {
      return {
        entity: null,
        entityBestItemsSet: null,
        redirecting: false,
        relatedCollections: null
      };
    },

    async fetch() {
      this.redirecting = false;
      if (!this.isRouteValid) {
        return this.$error(404, { scope: 'page' });
      }

      const entityUri = getEntityUri(this.collectionType, this.$route.params.pathMatch);
      if (entityUri !== this.$store.state.entity.id) {
        // TODO: group as a reset action on the store?
        this.$store.commit('entity/setId', null);
        this.$store.commit('entity/setEditable', false);
      }
      this.$store.commit('entity/setId', entityUri);

      try {
        const entity = await this.$apis.entity.get(this.collectionType, this.$route.params.pathMatch);

        this.entity = pick(entity, FIELDS);
        this.$store.commit('search/setCollectionLabel', this.title.values[0]);

        await this.fetchEntityBestItemsSet();

        // TODO: don't do this on SSRs, it's too expensive. instead just update
        //       window.location when mounted, and set Content-Location response
        //       header, and canonical urls to include the prefLabel
        this.redirecting = redirectToPrefPath(
          this.entity.id,
          this.entity.prefLabel.en,
          { route: this.$route, redirect: this.$nuxt.context.redirect }
        );
      } catch (e) {
        this.$error(e, { scope: 'page' });
      }
    },

    computed: {
      isRouteValid() {
        return !!getEntityTypeApi(this.collectionType) &&
          this.entityId?.match(/^\d+$/);
      },
      pageMeta() {
        return {
          title: this.title.values[0],
          description: this.descriptionText,
          ogType: 'article'
        };
      },
      searchOverrides() {
        const defaultParams = {};

        if (this.entity) {
          const entityQuery = getEntityQuery(this.entity.id);
          defaultParams.qf = [entityQuery];
          defaultParams.query = entityQuery; // Triggering best bets.
        }

        return defaultParams;
      },
      entityId() {
        return normalizeEntityId(this.$route.params.pathMatch);
      },
      collectionType() {
        return this.$route.params.type;
      },
      description() {
        let description = null;

        if (this.entity?.note) {
          description = langMapValueForLocale(this.entity.note, this.$i18n.locale);
        } else if (this.entity?.description) {
          description = langMapValueForLocale(this.entity.description, this.$i18n.locale);
        }

        return description;
      },
      descriptionText() {
        return ((this.description?.values?.length || 0) >= 1) ? this.description.values[0] : null;
      },
      editable() {
        return this.entity &&
          this.userIsEntitiesEditor &&
          ['topic', 'organisation'].includes(this.collectionType);
      },
      userIsEntitiesEditor() {
        return this.$auth.userHasClientRole('entities', 'editor');
      },
      route() {
        return {
          name: 'collections-type-all',
          params: {
            type: this.collectionType,
            pathMatch: this.$route.params.pathMatch
          }
        };
      },
      title() {
        let title;

        if (!this.entity) {
          title = this.titleFallback();
        } else if (this.organisationNativeName) {
          title = langMapValueForLocale(this.organisationNativeName, this.$i18n.locale);
        } else {
          title = langMapValueForLocale(this.entity.prefLabel, this.$i18n.locale);
        }

        return title;
      },
      hasUserQuery() {
        return this.$route.query.query &&  this.$route.query.query !== '';
      },
      organisationNativeName() {
        return this.organizationEntityNativeName(this.entity);
      }
    },

    methods: {
      organizationEntityNativeName,
      handleEntityRelatedCollectionsFetched(relatedCollections) {
        this.relatedCollections = relatedCollections;
      },
      async fetchEntityBestItemsSet() {
        if (!this.userIsEntitiesEditor) {
          this.entityBestItemsSet = null;
          return;
        }

        const searchResponse = await this.$apis.set.search({
          profile: 'items',
          query: 'type:EntityBestItemsSet',
          qf: `subject:${this.entity.id}`
        });

        const entityBestItemsSetId = searchResponse.items?.[0] || null;
        if (entityBestItemsSetId) {
          const [setResponse, itemsResponse] = await Promise.all([
            this.$apis.set.get(entityBestItemsSetId),
            this.$apis.set.getItemIds(entityBestItemsSetId)
          ]);
          this.entityBestItemsSet = {
            ...setResponse,
            items: itemsResponse
          };
        } else {
          this.entityBestItemsSet = null;
        }
      },
      titleFallback(title) {
        return {
          values: [title],
          code: null
        };
      },
      handleUpdated() {
        this.$fetch();
      }
    }
  };
</script>
