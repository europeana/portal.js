<template>
  <div
    class="ml-xl-auto w-100"
    data-qa="main navigation"
  >
    <ul class="navbar-nav list-unstyled w-100">
      <template
        v-for="(group, index) in linkGroups"
      >
        <li
          v-if="group.key"
          :key="group.key"
          class="w-100"
        >
          <span
            :id="`link-group-label-${index}`"
            class="link-group-label text-uppercase d-block mb-0"
          >
            {{ $t(`sideNavigation.${group.key}`) }}
          </span>
          <ul
            class="list-unstyled"
            :aria-labelledby="`link-group-label-${index}`"
          >
            <PageNavLink
              v-for="(link, i) in group.items"
              :key="i"
              :link="link"
              :sidebar-nav="sidebarNav"
            />
          </ul>
        </li>
        <template v-else>
          <PageNavLink
            v-for="(link, i) in group.items"
            :key="i"
            :link="link"
            :sidebar-nav="sidebarNav"
          />
        </template>
      </template>
    </ul>
    <div
      v-if="sidebarNav"
      class="auth-link-wrapper fixed-bottom bg-white"
    >
      <b-button
        :url="authLinks[0].url"
        :to="authLinks[0].to"
        :data-qa="authLinks[0].dataQa"
        :variant="isAuthenticated ? 'outline-primary': 'primary'"
        class="w-100"
      >
        <span
          :class="['nav-link-icon', `icon-${authLinks[0].icon}`]"
        />
        {{ authLinks[0].text }}
      </b-button>
    </div>
  </div>
</template>

<script>
  import PageNavLink from './PageNavLink';

  export default {
    name: 'PageNavigation',

    components: {
      PageNavLink
    },

    props: {
      sidebarNav: {
        type: Boolean,
        default: false
      }
    },

    data() {
      return {
        accountLink: { url: '/account',
                       icon: 'account',
                       text: this.$t('account.title'),
                       dataQa: 'account link' },

        logoutLink: { url: '/account/logout',
                      icon: 'logout',
                      to: '/account/logout',
                      text: this.$t('account.linkLogout'),
                      dataQa: 'log out link' }
      };
    },

    computed: {
      loginLink() {
        return { url: '/account/login',
                 icon: 'login',
                 to: { name: 'account-login', query: { redirect: this.$route.fullPath } },
                 text: this.$t('account.linkLoginJoin'),
                 dataQa: 'log in link' };
      },
      authLinks() {
        return this.isAuthenticated ? [
          this.sidebarNav ? this.logoutLink : this.accountLink
        ] : [
          this.loginLink
        ];
      },
      mainNavigation() {
        return [
          { url: '/', icon: 'home', text: this.$t('header.navigation.home') },
          { url: '/collections', icon: 'collections', text: this.$t('header.navigation.collections') },
          { url: '/stories', icon: 'stories', text: this.$t('header.navigation.stories') },
          { url: '/share-your-collections', icon: 'institution', text: this.$t('header.navigation.shareYourCollections') }
        ];
      },
      sidebarNavigation() {
        return [
          {
            key: 'collections',
            items: [
              { url: '/educators', icon: 'school', text: this.$t('header.navigation.educators') },
              { url: '/research', icon: 'academia', text: this.$t('header.navigation.research') },
              { url: '/partners', icon: 'partner', text: this.$t('header.navigation.partners') }
            ]
          },
          {
            key: 'about',
            items: [
              { url: '/about-europeana', icon: 'info', text: this.$t('header.navigation.about') },
              { url: '/help', icon: 'help', text: this.$t('header.navigation.help') },
              { url: '/feature-ideas', icon: 'feature-ideas', text: this.$t('header.navigation.featureIdeas') }
            ].concat(this.isAuthenticated ? { url: '/account', icon: 'account', text: this.$t('account.title'), dataQa: 'account link' } : [])
          }
        ];
      },
      linkGroups() {
        if (this.sidebarNav) {
          return [{ items: this.mainNavigation }].concat(this.sidebarNavigation);
        } else {
          return [{ items: this.mainNavigation.concat(this.authLinks) }];
        }
      },
      isAuthenticated() {
        return this.$store.state.auth.loggedIn;
      }
    },
    mounted() {
      window.addEventListener('storage', this.storageEvent);
    },
    methods: {
      storageEvent(event) {
        if (event.key === 'logout-event') {
          this.$auth.logout();
        }
      }
    }
  };
</script>

<style lang="scss" scoped>
  @import '@europeana/style/scss/variables';

  .link-group-label {
    font-size: $font-size-small;
    color: $darkgrey-light;
    font-weight: 600;
    padding: 1.25rem 0.5rem 0.625rem;

    @media (min-width: $bp-4k) {
      font-size: $font-size-small-4k;
      padding: calc(1.5 * 1.25rem) 0.75rem calc(1.5 * 0.625rem);
    }
  }

  .auth-link-wrapper {
    padding: 1rem;
    z-index: 10;

    @media (min-width: $bp-4k) {
      padding: 1.5rem;
    }
  }
</style>
