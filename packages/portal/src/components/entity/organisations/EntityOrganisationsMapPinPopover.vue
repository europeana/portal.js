<template>
  <b-card
    v-show="entity"
    class="m-sm-1 popover-content"
  >
    <b-button
      variant="dark-flat"
      class="close-button position-absolute"
      :aria-label="$t('actions.close')"
      @click="closePopover"
    >
      <span class="icon-clear" />
    </b-button>
    <TransitionGroup
      name="fade"
    >
      <div
        v-if="resizedLogo"
        key="logo"
        class="organisation-logo mb-2"
        :style="`background-image: url('${resizedLogo}')`"
      />
      <SmartLink
        key="title"
        :destination="entityRoute"
      >
        <b-card-title
          v-if="title"
          title-tag="h3"
          class="mb-2"
          :lang="langAttribute(title.code, $i18n.locale)"
        >
          {{ title.values[0] }}
        </b-card-title>
        <b-card-sub-title
          v-if="subTitle"
          :lang="langAttribute(subTitle.code, $i18n.locale)"
          sub-title-tag="h4"
        >
          {{ subTitle.values[0] }}
        </b-card-sub-title>
      </SmartLink>
      <b-card-text
        v-if="location"
        key="location"
        text-tag="div"
        class="organisation-location d-flex align-items-center mt-3 mb-2"
        lang="en"
      >
        <span class="icon-location" />
        {{ location }}
      </b-card-text>
      <div
        v-if="items.length > 0"
        key="items"
      >
        <h4 class="context-label mt-3 mb-1">
          {{ $t('related.collection.preview') }}
        </h4>
        <div class="d-flex mx-n2">
          <ItemPreviewCard
            v-for="item in items"
            :key="item.id"
            :item="item"
            variant="circle"
            class="mx-2 mb-0"
          />
        </div>
      </div>
    </TransitionGroup>
  </b-card>
</template>

<script>
  import pick from 'lodash-es/pick';
  import { langAttribute } from '@/utils/langAttribute.js';
  import { langMapValueForLocale } from  '@europeana/i18n';
  import { organizationEntityNativeName, organizationEntityNonNativeEnglishName } from '@/utils/europeana/entities/organizations.js';
  import { getEntityQuery, getWikimediaThumbnailUrl } from '@/plugins/europeana/entity.js';
  import { getLabelledSlug } from '@/plugins/europeana/utils.js';

  import ItemPreviewCard from '@/components/item/ItemPreviewCard';
  import SmartLink from '@/components/generic/SmartLink';

  const FIELDS = [
    'id',
    'logo',
    'prefLabel',
    'hasAddress'
  ];

  export default {
    name: 'EntityOrganisationsMapPinPopover',

    components: {
      ItemPreviewCard,
      SmartLink
    },

    props: {
      entityId: {
        type: String,
        default: ''
      }
    },

    data() {
      return {
        entity: null,
        items: []
      };
    },

    async fetch() {
      if (this.entityId) {
        const entityQuery = getEntityQuery(this.entityId);

        const [entity, itemResults] = await Promise.all([
          this.$apis.entity.get('organisation', this.entityId.split('/').pop()),
          // TODO: duplicates what's in CollectionPage; extract to a util fn
          this.$apis.record.search({
            qf: [entityQuery],
            query: entityQuery, // Triggering best bets.
            rows: 5
          })
        ]);

        this.entity = pick(entity, FIELDS);
        this.items = itemResults.items || [];
      }
    },

    computed: {
      entityRoute() {
        const slug = this.entity && getLabelledSlug(this.entity?.id, this.entity?.prefLabel?.en);
        return slug && `/collections/organisation/${slug}`;
      },
      title() {
        return langMapValueForLocale(organizationEntityNativeName(this.entity), this.$i18n.locale);
      },
      organisationNonNativeEnglishName() {
        return this.organizationEntityNonNativeEnglishName(this.entity);
      },
      subTitle() {
        return this.organisationNonNativeEnglishName ?
          langMapValueForLocale(this.organisationNonNativeEnglishName, this.$i18n.locale) :
          null;
      },
      resizedLogo() {
        return this.entity?.logo?.id && getWikimediaThumbnailUrl(this.entity.logo.id, 120);
      },
      location() {
        return [this.entity?.hasAddress?.locality, this.entity?.hasAddress?.countryName].filter(Boolean).join(', ');
      }
    },

    watch: {
      entityId() {
        this.entity = null;
        this.items = [];
        this.$fetch();
      }
    },

    methods: {
      organizationEntityNativeName,
      organizationEntityNonNativeEnglishName,
      langAttribute,
      closePopover() {
        this.$emit('close');
      }
    }
  };
</script>

<style lang="scss" scoped>
@import '@europeana/style/scss/variables';
@import '@europeana/style/scss/transitions';

.card:not(.circle-card) {
  border: none;
  box-shadow: $boxshadow;

  @media (max-width: ($bp-small - 1px)) {
    border-bottom: 1px solid $lightgrey;
    padding-right: 0.75rem;
  }

  ::v-deep .card-body {
    max-width: 21.25rem;

    @media (min-width: $bp-4k) {
      max-width: calc(1.5 * 21.25rem);
    }

    .close-button {
      top: 0.75rem;
      right: 0.75rem;
      padding: 0.25rem;
      line-height: 1;

      @media (min-width: $bp-small) {
        // only visible on focus for keyboard nav
        &:not(:focus) {
          clip: rect(0 0 0 0);
          clip-path: inset(50%);
          height: 1px;
          overflow: hidden;
          position: absolute;
          white-space: nowrap;
          width: 1px;
        }
      }

      span {
        font-size: $font-size-base;
        color: $darkgrey;
      }
    }

    .organisation-logo {
      background-color: $white;
    }

    .card-title {
      font-size: $font-size-medium;
      font-weight: 600;

      @media (min-width: $bp-4k) {
        font-size: $font-size-medium-4k;
      }
    }

    .card-subtitle {
      font-size: $font-size-extrasmall;
      font-weight: 600;
      text-transform: uppercase;
      margin-top: 0;

      @media (min-width: $bp-4k) {
        font-size: $font-size-extrasmall-4k;
      }
    }

    a {
      display: block;
      text-decoration: none;

      &:hover {
        .card-title,
        .card-subtitle {
          color: $blue !important;
        }
      }
    }

    .card-text {
      color: $darkgrey;
      font-size: $font-size-small;
      font-weight: 600;

      @media (min-width: $bp-4k) {
        font-size: $font-size-small-4k;
      }

      [class^='icon-'],
      [class*=' icon-'] {
        font-size: $font-size-large;
        color: $black;

        @media (min-width: $bp-4k) {
          font-size: $font-size-large-4k;
        }
      }
    }
  }
}

.fade-leave-active {
  transition: none;
}
</style>
