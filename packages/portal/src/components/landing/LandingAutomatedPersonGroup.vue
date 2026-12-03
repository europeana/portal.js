<template>
  <LandingPersonSection
    :section="sectionWithPeople"
    :title-tag="titleTag"
  />
</template>

<script>
  import LandingPersonSection from '@/components/landing/LandingPersonSection';
  import contactsByGroupIdentifierGraphql from '@/graphql/queries/contactsByGroupIdentifier.graphql';

  export default {
    name: 'LandingAutomatedPersonGroup',

    components: {
      LandingPersonSection
    },

    props: {
      /**
       * Automated person group data (identifier, headline, text)
       */
      section: {
        type: Object,
        default: () => {}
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
      const variables = {
        groupIdentifier: this.section.identifier,
        locale: this.$i18n.localeProperties.iso,
        preview: this.$route.query?.mode === 'preview'
      };

      const response = await this.$contentful.query(contactsByGroupIdentifierGraphql, variables);

      this.people = response?.data?.zohoContactCollection?.items;
    },

    computed: {
      sectionWithPeople() {
        return { ...this.section, hasPartCollection: { items: this.people } };
      }
    }
  };
</script>
