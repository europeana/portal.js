<template>
  <div
    class="ml-xl-auto w-100"
    data-qa="main navigation"
  >
    <div
      v-for="(group, index) in linkGroups"
      :key="index"
      class="w-100"
    >
      <h2
        v-if="group.key"
        class="link-group-label text-uppercase mb-0"
      >
        {{ $t(`sideNavigation.${group.key}`) }}
      </h2>
      <ul
        class="navbar-nav"
      >
        <li
          v-for="(link, i) in group.items"
          :key="i"
          class="nav-item"
          :class="{ 'sidebar-nav-item': sidebarNav }"
        >
          <b-link
            v-b-toggle.menu
            :to="link.to || localePath(link.url)"
            :target="null"
            :data-qa="link.dataQa"
            class="nav-link"
          >
            <span
              v-if="sidebarNav"
              :class="renderIcon(link.url)"
            />
            {{ link.text }}
          </b-link>
        </li>
      </ul>
    </div>
    <b-button
      v-if="sidebarNav"
      :url="authLinks[0].url"
      :to="authLinks[0].to"
      :data-qa="authLinks[0].dataQa"
      :variant="isAuthenticated? 'outline-primary': 'primary'"
      class="account-button mt-auto"
    >
      <span
        :class="renderIcon(authLinks[0].url)"
      />
      {{ authLinks[0].text }}
    </b-button>
  </div>
</template>

<script>
  export default {
    name: 'PageNavigation',

    props: {
      sidebarNav: {
        type: Boolean,
        default: false
      }
    },

    data() {
      return {
        accountLink: { url: '/account',
                       text: this.$t('account.title'),
                       dataQa: 'account link' },

        logoutLink: { url: '/account/logout',
                      to: '/account/logout',
                      text: this.$t('account.linkLogout'),
                      dataQa: 'log out link' }

      };
    },

    computed: {
      loginLink() {
        return { url: '/account/login',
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
          { url: '/', text: this.$t('header.navigation.home') },
          { url: '/collections', text: this.$t('header.navigation.collections') },
          { url: '/stories', text: this.$t('header.navigation.stories') },
          { url: '/share-your-collections', text: this.$t('header.navigation.shareYourCollections') }
        ];
      },
      sidebarNavigation() {
        return [
          {
            key: 'collections',
            items: [
              { url: '/educators', text: this.$t('header.navigation.educators') },
              { url: '/research', text: this.$t('header.navigation.research') },
              { url: '/partners', text: this.$t('header.navigation.partners') }
            ]
          },
          {
            key: 'about',
            items: [
              { url: '/about-us', text: this.$t('header.navigation.about') },
              { url: '/help', text: this.$t('header.navigation.help') },
              { url: '/feature-ideas', text: this.$t('header.navigation.featureIdeas') }
            ].concat(this.isAuthenticated ? { url: '/account', text: this.$t('account.title'), dataQa: 'account link' } : [])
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
      },
      isAccountPage() {
        return this.$route.name.startsWith('account');
      }
    },
    mounted() {
      window.addEventListener('storage', this.storageEvent);
    },
    methods: {
      renderIcon(url) {
        let className = '';
        switch (url) {
        case ('/collections'):
        case ('/help'):
        case ('/stories'):
        case ('/account'):
        case ('/account/login'):
        case ('/account/logout'):
        case ('/feature-ideas'):
          className = `icon-${url.split('/').pop()}`;
          break;
        case ('/'):
          className = 'icon-home';
          break;
        case ('/educators'):
          className = 'icon-school';
          break;
        case ('/partners'):
          className = 'icon-partner';
          break;
        case ('/research'):
          className = 'icon-academia';
          break;
        case ('/about-us'):
          className = 'icon-info';
          break;
        case ('/share-your-collections'):
          className = 'icon-institution';
          break;
        default:
          className = 'icon-info blank';
          break;
        }
        return `nav-link-icon ${className}`;
      },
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
  @import '@europeana/style/scss/icon-font';

  .link-group-label {
    font-size: $font-size-small;
    color: $darkgrey-light;
    font-weight: 600;
    margin-left: 0.5rem;
    padding: 0 0.5rem;

    @media (min-width: $bp-4k) {
      font-size: $font-size-small-4k;
      margin-left: 0.75rem;
      padding: 0 0.75rem;
    }
  }

  .account-button {
    margin-left: 1rem;
    margin-right: 1rem;

    @media (min-width: $bp-4k) {
      margin-left: 1.5rem;
      margin-right: 1.5rem;    }
  }

  .nav-item {
    margin-right: 1rem;

    .topnav {
      display: inherit;
    }

    &:nth-last-child(2) {
      margin-right: 0;
    }

    .nav-link {
      color: $darkgrey;
      text-decoration: none;
      font-size: $font-size-base;
      display: flex;

      @media (min-width: $bp-4k) {
        font-size: $font-size-base-4k;
        padding: 0.75rem;
      }

      &:hover {
        color: $innovationblue;
      }

      &.exact-active-link {
        &::after {
          content: '';
          position: absolute;
          border-bottom: solid 0.1875em $blue;
          display: block;
          width: 100%;
          z-index: 1;
          left: 0;
          right: 0;
          bottom: 0;
          font-size: $font-size-base;

          @media (min-width: $bp-4k) {
            font-size: $font-size-base-4k;
          }
        }
      }

      .nav-link-icon {
        display: inline-block;
        font-size: $font-size-base;
        z-index: 1;
        margin-right: 0.75rem;

        @media (min-width: $bp-4k) {
          font-size: $font-size-base-4k;
        }

        &::before {
          @extend %icon-font;

          color: $greyblack;
          transition: $standard-transition;
          font-size: $font-size-large;

          @media (min-width: $bp-4k) {
            font-size: $font-size-large-4k;
          }
        }

        &.blank::before {
          color: transparent;
        }
      }
    }

    &:not(.sidebar-nav-item) {
      width: auto;
      margin: auto;

      .nav-link {
        text-transform: uppercase;
        font-size: $font-size-small;
        font-weight: 600;
        padding: 1.1rem 0.5rem;

        @media (min-width: $bp-4k) {
          font-size: $font-size-small-4k;
          padding: 1.65rem 0.75rem;
        }

        span {
          position: relative;
        }

        .nav-link-icon {
          display: none;
        }
      }
    }

    &.sidebar-nav-item {
      width: 100%;
      margin: 0 0 0.25rem;
      position: relative;

      @media (min-width: $bp-4k) {
        margin-bottom: calc(1.5 * 0.25rem);
      }

      &:nth-last-child(2) {
        margin-right: 0;
      }

      &:first-of-type,
      &:last-of-type {
        display: block;
      }

      .nav-link {
        font-weight: 400;
        border-radius: $border-radius-small;
        transition: $standard-transition;
        font-size: $font-size-base;

        @media (min-width: $bp-4k) {
          border-radius: calc(1.5 * $border-radius-small);
          font-size: $font-size-base-4k;
        }

        &.exact-active-link,
        &:hover {
          color: $white;
          background: $blue;

          &::before,
          &::after {
            display: none;
          }

          .nav-link-icon::before {
            color: $white;
          }
        }
      }
    }
  }
</style>
