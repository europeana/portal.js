<template>
  <div
    class="landing-sub-section bg-lightgrey"
  >
    <b-container class="landing-sub-section-container">
      <div class="header mx-auto">
        <h2 class="mx-auto">
          {{ title }}
        </h2>
        <!-- eslint-disable vue/no-v-html -->
        <div
          v-if="text"
          class="text mx-auto mb-3"
          v-html="parseMarkdown(text)"
        />
        <!-- eslint-enable vue/no-v-html -->
      </div>
      <div
        v-for="(section, index) in sections"
        :id="sectionId(section)"
        :key="index"
      >
        <LandingContentCardGroup
          v-if="contentfulEntryHasContentType(section, 'CardGroup')"
          :section="section"
          title-tag="h3"
        />
        <LandingImageCard
          v-if="contentfulEntryHasContentType(section, 'ImageCard')"
          :card="section"
          title-tag="h3"
        />
        <template
          v-if="contentfulEntryHasContentType(section, 'AutomatedCardGroup')"
        >
          <LandingAutomatedCardGroup
            v-if="section.genre === 'Europeana numbers'"
            :genre="section.genre"
            :static-items="section.staticItems"
          />
          <BrowseAutomatedCardGroup
            v-else
            :section-type="section.genre"
          />
        </template>
        <LandingInfoCardGroup
          v-if="contentfulEntryHasContentType(section, 'InfoCardGroup')"
          :title="section.name"
          title-tag="h3"
          :text="section.text"
          :info-cards="section.hasPartCollection && section.hasPartCollection.items"
          :link="section.link"
        />
        <LandingIllustrationGroup
          v-if="contentfulEntryHasContentType(section, 'IllustrationGroup')"
          :title="section.name"
          :text="section.text"
          :illustrations="section.hasPartCollection && section.hasPartCollection.items"
        />
        <LandingPersonSection
          v-else-if="contentfulEntryHasContentType(section, 'PersonGroup')"
          :section="section"
          title-tag="h3"
        />
        <LandingAutomatedPersonGroup
          v-else-if="contentfulEntryHasContentType(section, 'AutomatedPersonGroup')"
          :section="section"
          title-tag="h3"
        />
      </div>
    </b-container>
  </div>
</template>

<script>
  import contentfulEntryHasContentType from '@/utils/contentful/entryHasContentType.js';
  import sectionId from '@/utils/contentful/sectionId.js';
  import parseMarkdown from '@/utils/markdown/parse.js';

  export default {
    name: 'LandingSubSection',

    components: {
      BrowseAutomatedCardGroup: () => import('@/components/browse/BrowseAutomatedCardGroup'),
      LandingAutomatedPersonGroup: () => import('@/components/landing/LandingAutomatedPersonGroup'),
      LandingContentCardGroup: () => import('@/components/landing/LandingContentCardGroup'),
      LandingAutomatedCardGroup: () => import('@/components/landing/LandingAutomatedCardGroup'),
      LandingIllustrationGroup: () => import('@/components/landing/LandingIllustrationGroup'),
      LandingImageCard: () => import('@/components/landing/LandingImageCard'),
      LandingInfoCardGroup: () => import('@/components/landing/LandingInfoCardGroup'),
      LandingPersonSection: () => import('@/components/landing/LandingPersonSection')
    },

    props: {
      /**
       * H2 title to display above the info cards
       */
      title: {
        type: String,
        default: null
      },
      /**
       * Text to display under title and above the info cards
       */
      text: {
        type: String,
        default: null
      },
      /**
       * List of sections
       */
      sections: {
        type: Array,
        default: () => []
      }
    },

    methods: {
      contentfulEntryHasContentType,
      parseMarkdown,
      sectionId
    }
  };
</script>

<style lang="scss" scoped>
  @import '@europeana/style/scss/variables';

  .landing-sub-section-container {
    padding-top: 3rem;
    border-bottom: 1px solid transparent; // fix for when any margin of the last child component causes different bg to display

    @media (min-width: $bp-large) {
      padding-top: 6rem;
    }

    @media (min-width: $bp-4k) {
      padding-top: 15rem;
    }
  }

  .header {
    max-width: 1250px;
    padding-bottom: 1rem;
    text-align: center;

    @media (min-width: $bp-medium) {
      padding-bottom: 4rem;
    }

    @media (min-width: $bp-4k) {
      max-width: 2500px;
      padding-bottom: 8rem;
    }

    h2 {
      max-width: $max-text-column-width;

      @media (min-width: $bp-4k) {
        max-width: $max-text-column-width-landing-4k;
      }
    }
  }

  .text {
    color: $darkgrey;
    max-width: $max-text-column-width;

    @media (min-width: $bp-4k) {
      max-width: $max-text-column-width-landing-4k;
    }

    ::v-deep a {
      color: $darkgrey;
    }
  }

  ::v-deep .landing-content-card-group .container {
    max-width: none;
    padding-left: 0;
    padding-right: 0;

    @media (min-width: $bp-4k) {
      max-width: 2500px;
    }
  }

  ::v-deep .landing-illustration-group {
    .swiper-slide {
      background-color: $lightgrey; // Set a background color for mix-blend-mode to work properly
    }

    .swiper-button-prev,
    .swiper-button-next {
      background: $white;
    }
  }
</style>

<docs lang="md">
  ```jsx
    import '@europeana/style/scss/landing.scss';
    <div class="landing-page xxl-page">
      <LandingSubSection
        title="This is a title for a sub section"
        text="A __description__ what this section is all about"
        :sections="[
                    {
            __typename: 'AutomatedCardGroup',
            genre: 'Europeana numbers',
            staticItems:[ { info: '16,000 +', label: 'Visits per day' }, { info: '57,000,000 +', label: 'Items' }, { info: '2,600 +', label: 'Providing institutions' } ]
          },
          {
            __typename: 'InfoCardGroup',
            name: 'This is a title for an info card group',
            text: 'A __description__ what this section is all about',
            hasPartCollection: { items:
              [ {
                __typename: 'InfoCard',
                name: 'Info card title',
                text: 'This text contains info. It can be __marked__ and accompanied by an image.',
                image: {
                  url: illustrations.support,
                  contentfulEntryHasContentType: 'image/svg+xml', description: '', width: 111, height: 111
                }
              }, {
                __typename: 'InfoCard',
                name: 'Info card title',
                text: 'This text contains info. It can be __marked__ and accompanied by an image.',
                image: {
                  url: illustrations.support,
                  contentfulEntryHasContentType: 'image/svg+xml', description: '', width: 111, height: 111
                }
              }, {
                __typename: 'InfoCard',
                name: 'Info card title',
                text: 'This text contains info. It can be __marked__ and accompanied by an image.',
                image: {
                  url: illustrations.support,
                  contentfulEntryHasContentType: 'image/svg+xml', description: '', width: 111, height: 111
                }
              } ]
            }
          }
        ]"
      />
    </div>
  ```
</docs>
