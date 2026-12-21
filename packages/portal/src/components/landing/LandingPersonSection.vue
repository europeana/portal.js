<template>
  <b-container
    v-if="!$fetchState.pending"
    class="person-section-container"
  >
    <PersonSection
      :identifier="section.identifier"
      :title="section.headline"
      :title-tag="titleTag"
      :description="section.text"
      :people="people"
    />
  </b-container>
</template>
<script>
  import peopleByGroupGraphql from '@/graphql/queries/peopleByGroup.graphql';
  import PersonSection from '@/components/person/PersonSection';

  export default {
    name: 'LandingPersonSection',

    components: {
      PersonSection
    },

    props: {
      section: {
        type: Object,
        required: true
      },
      /**
       * Heading title level to use. Override default for when used in subsection to keep correct heading structure.
       */
      titleTag: {
        type: String,
        default: 'h2'
      }
    },

    data() {
      return {
        people: []
      };
    },

    async fetch() {
      let people = this.section.hasPartCollection?.items;

      if (!people) {
        const variables = {
          identifier: this.section.identifier,
          locale: this.$i18n.localeProperties.iso,
          preview: this.$route.query?.mode === 'preview'
        };

        const response = await this.$contentful.query(peopleByGroupGraphql, variables);
        people = response?.data?.personGroupCollection?.items?.[0]?.hasPartCollection?.items || [];
      }

      this.people = people;
    }
  };
</script>

<style lang="scss" scoped>
@import '@europeana/style/scss/variables';

.person-section-container {
  --bp-4k-increment: 2;

  margin-top: 1.5rem;
  margin-bottom: 3rem;
  margin-left: auto;
  margin-right: auto;
  padding-top: 1.5rem;

  @media (min-width: $bp-large) {
    margin-top: 3rem;
    padding-top: 3rem;
  }

  @media (min-width: $bp-4k) {
    margin-top: calc(var(--bp-4k-increment) * 3rem);
    padding-top: calc(var(--bp-4k-increment) * 3rem);
  }

  @at-root .landing-sub-section & {
    margin-top: 0;
    padding-top: 0;
  }

  ::v-deep .person-card,
  ::v-deep .person-section {
    --bp-4k-increment: 2;
  }

  ::v-deep .section-header {
    @media (min-width: $bp-large) {
      margin-bottom: 3rem;
    }

    @media (min-width: $bp-4k) {
      margin-bottom: calc(var(--bp-4k-increment) * 3rem);
    }
  }
}
</style>
