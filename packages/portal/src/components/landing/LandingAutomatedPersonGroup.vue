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
      getRoleByGroupIdentifier(person) {
        let personRole;
        for (const role of ['roleChair', 'roleViceChair', 'roleTreasurer', 'roleMember']) {
          if (person[role]?.includes(this.groupIdentifier)) {
            personRole = role;
            break;
          }
        }
        return personRole;
      },
      peopleWithRoles(people) {
        return this.sortByRole(people.map((person) => ({ ...person, role: this.getRoleByGroupIdentifier(person) })));
      },
      sortByRole(people) {
        return people.sort((x, y) => {
          if (x.role === y.role) {
            return NaN;
          }
          switch (x.role) {
          case 'roleChair':
            return -1;
          case 'roleViceChair':
            if (['roleTreasurer', 'roleMember'].includes(y.role)) {
              return -1;
            }
            break;
          case 'roleTreasurer':
            if (y.role === 'roleMember') {
              return -1;
            }
            break;
          }
          return 1;
        });
      }
    }
  };
</script>
