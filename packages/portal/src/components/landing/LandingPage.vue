<template>
  <div
    class="landing-page xxl-page"
    data-qa="landing page"
  >
    <LandingHero
      :headline="headline"
      :text="text"
      :cta="cta"
      :cta-help-text="ctaHelpText"
      :hero-image="primaryImageOfPage"
    />
    <div
      v-for="(section, index) in sectionsWithClasses"
      :id="sectionId(section)"
      :key="index"
      class="scroll-margin-top"
      :class="section.classes"
    >
      <LandingContentCardGroup
        v-if="contentfulEntryHasContentType(section, 'CardGroup')"
        :section="section"
      />
      <LandingIllustrationGroup
        v-else-if="contentfulEntryHasContentType(section, 'IllustrationGroup')"
        :title="section.name"
        :text="section.text"
        :illustrations="section.hasPartCollection && section.hasPartCollection.items"
      />
      <LandingInfoCardGroup
        v-else-if="contentfulEntryHasContentType(section, 'InfoCardGroup')"
        :title="section.name"
        :text="section.text"
        :info-cards="section.hasPartCollection && section.hasPartCollection.items"
        :link="section.link"
        :background-image="section.image"
      />
      <b-container
        v-else-if="contentfulEntryHasContentType(section, 'ImageCard')"
        class="image-card-container"
      >
        <LandingImageCard
          :card="section"
        />
      </b-container>

      <LandingImageCardGroup
        v-else-if="contentfulEntryHasContentType(section, 'ImageCardGroup')"
        :title="section.name"
        :text="section.text"
        :image-cards="section.hasPartCollection && section.hasPartCollection.items"
        :background-image="section.image"
      />
      <LandingSubSection
        v-else-if="contentfulEntryHasContentType(section, 'LandingSubSection')"
        :title="section.name"
        :text="section.text"
        :sections="section.hasPartCollection && section.hasPartCollection.items"
      />
      <LandingEmbed
        v-else-if="contentfulEntryHasContentType(section, 'EmbedSection')"
        :title="section.name"
        :text="section.text"
        :background-image="section.image"
        :embed="section.embed"
        :link="section.link"
      />
      <LandingCallToAction
        v-else-if="contentfulEntryHasContentType(section, 'PrimaryCallToAction')"
        :title="section.name"
        :text="section.text"
        :link="section.relatedLink"
        :background-image="section.image"
      />
      <LandingPersonSection
        v-else-if="contentfulEntryHasContentType(section, 'PersonGroup')"
        :section="section"
      />
      <LandingAutomatedPersonGroup
        v-else-if="contentfulEntryHasContentType(section, 'AutomatedPersonGroup')"
        :section="section"
      />
    </div>
    <span id="landing-tooltip-container" />
  </div>
</template>

<script>
  import LandingHero from './LandingHero';
  import contentfulEntryHasContentType from '@/utils/contentful/entryHasContentType.js';
  import sectionId from '@/utils/contentful/sectionId.js';

  export default {
    name: 'LandingPage',

    components: {
      LandingAutomatedPersonGroup: () => import('@/components/landing/LandingAutomatedPersonGroup'),
      LandingContentCardGroup: () => import('./LandingContentCardGroup'),
      LandingCallToAction: () => import('./LandingCallToAction'),
      LandingHero,
      LandingIllustrationGroup: () => import('./LandingIllustrationGroup'),
      LandingInfoCardGroup: () => import('./LandingInfoCardGroup'),
      LandingImageCard: () => import('./LandingImageCard'),
      LandingImageCardGroup: () => import('./LandingImageCardGroup'),
      LandingSubSection: () => import('./LandingSubSection'),
      LandingEmbed: () => import('./LandingEmbed'),
      LandingPersonSection: () => import('./LandingPersonSection')
    },

    props: {
      headline: {
        type: String,
        required: true
      },
      text: {
        type: String,
        default: null
      },
      cta: {
        type: Object,
        default: null
      },
      ctaHelpText: {
        type: String,
        default: null
      },
      sections: {
        type: Array,
        default: () => []
      },
      primaryImageOfPage: {
        type: Object,
        default: null
      }
    },

    computed: {
      sectionsWithClasses() {
        // reduce instead of map to be able to access the previous modified section and read the added class
        return this.sections.reduce(this.addClassesToSections, []);
      }
    },

    methods: {
      contentfulEntryHasContentType,
      sectionId,

      isSubSectionOrCardGroup(section) {
        return this.contentfulEntryHasContentType(section, 'LandingSubSection') || this.contentfulEntryHasContentType(section, 'CardGroup');
      },

      addClassesToSections(memo, section, index) {
        const sectionBackground = section.profile?.background || section.image?.profile?.background;
        const classes = [];

        if (this.contentfulEntryHasContentType(section, 'ImageCard')) {
          classes.push('image-card-container-wrapper');
        }
        if (sectionBackground) {
          // image card group with highlight profile only highlights the header of the secion; skip background class
          if (!(this.contentfulEntryHasContentType(section, 'ImageCardGroup') && sectionBackground === 'highlight')) {
            classes.push(`bg-color-${sectionBackground}`);
          }
        }

        // add alternate background to landing sub section and card group when preceding section has no background
        if (this.isSubSectionOrCardGroup(section)) {
          const prev = memo[index - 1];

          // subsequent card group follows background style of preceding card group
          const subsequentCardGroup = this.contentfulEntryHasContentType(section, 'CardGroup') && this.contentfulEntryHasContentType(prev, 'CardGroup');
          const prevSectionHasBackgroundClass = prev?.classes?.some(c => c === 'bg-color-alternate' ||  c === 'bg-color-highlight');
          const prevSectionHasBackground = index === 0 || prevSectionHasBackgroundClass;

          if ((subsequentCardGroup && prevSectionHasBackground) ||
            (!subsequentCardGroup && !prevSectionHasBackground)) {
            classes.push('bg-color-alternate');
          }
        }

        memo.push({
          ...section,
          classes
        });

        return memo;
      }
    }
  };
</script>

<style lang="scss">
  @import '@europeana/style/scss/variables';
  @import '@europeana/style/scss/mixins';
  @import '@europeana/style/scss/landing';

  .landing-page {
    margin-top: -$page-header-height;

    @media (min-width: $bp-4k) {
      margin-top: -$page-header-height-4k;
    }

    .scroll-margin-top {
      scroll-margin-top: 3.5rem;

      @media (min-width: $bp-4k) {
        scroll-margin-top: 5rem;
      }
    }

    > div:last-child {
      &.bg-color-alternate,
      .bg-color-alternate,
      .bg-lightgrey {
        @include footer-cutout($lightgrey);
      }

      &.bg-color-highlight,
      .bg-color-highlight,
      .bg-dark {
        @include footer-cutout($blue);
      }

      &.bg-color-alternate,
      &.bg-color-highlight {
        position: relative;
      }
    }
  }
</style>

