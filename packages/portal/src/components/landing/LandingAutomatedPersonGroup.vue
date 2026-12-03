<template>
  <LandingPersonSection
    :section="sectionWithPeople"
    :title-tag="titleTag"
  />
</template>

<script>
  import LandingPersonSection from '@/components/landing/LandingPersonSection';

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

    computed: {
      sectionWithPeople() {
        return { ...this.section, hasPartCollection: { items: this.people } };
      }
    }
  };
</script>
