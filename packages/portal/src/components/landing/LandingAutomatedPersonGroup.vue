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
        groupIdentifier: this.groupIdentifier,
        locale: this.$i18n.localeProperties.iso,
        preview: this.$route.query?.mode === 'preview'
      };

      const response = await this.$contentful.query(contactsByGroupIdentifierGraphql, variables);

      const people = response?.data?.zohoContactCollection?.items;

      this.people = this.getPeopleWithRoles(people);
    },

    computed: {
      groupIdentifier() {
        return this.section.identifier;
      },
      sectionWithPeople() {
        return { ...this.section, hasPartCollection: { items: this.people } };
      }
    },

    methods: {
      getRoleByGroupIdentifier(person) {
        let personRoleForDisplay;
        for (const role of ['roleChair', 'roleViceChair', 'roleTreasurer', 'roleMember']) {
          if (person[role]?.includes(this.groupIdentifier)) {
            personRoleForDisplay = this.$t(`person.${role}`);
            break;
          }
        }
        return personRoleForDisplay;
      },
      getPeopleWithRoles(people) {
        return people.map((person) => ({ ...person, role: this.getRoleByGroupIdentifier(person) }));
      }
    }
  };
</script>
