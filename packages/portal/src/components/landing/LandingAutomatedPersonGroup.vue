<template>
  <LandingPersonSection
    :section="sectionWithPeople"
    :title-tag="titleTag"
  />
</template>

<script>
  import LandingPersonSection from '@/components/landing/LandingPersonSection';
  import contactsByGroupIdentifierGraphql from '@/graphql/queries/contactsByGroupIdentifier.graphql';

  const ROLES = ['roleChair', 'roleViceChair', 'roleTreasurer', 'roleMember'];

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

      this.people = this.peopleWithRoles(people);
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
      getPersonRole(person) {
        return ROLES.find((role) => person[role]?.includes(this.groupIdentifier));
      },
      getPersonLabel(role) {
        return role && this.$t(`person.${role}`);
      },
      peopleWithRoles(people) {
        return this.sortByRole(
          people.map((person) => ({ ...person, role: this.getPersonRole(person), label: this.getPersonLabel(this.getPersonRole(person)) }))
        );
      },
      sortByRole(people) {
        return people.sort((x, y) => {
          const xIndex = x.role ? ROLES.indexOf(x.role) : ROLES.length;
          const yIndex = y.role ? ROLES.indexOf(y.role) : ROLES.length;

          return xIndex - yIndex;
        });
      }
    }
  };
</script>
