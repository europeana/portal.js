<template>
  <div>
    <header
      id="header"
      v-visible-on-scroll
      class="container-fluid m-0 show xxl-page"
      role="banner"
      :aria-label="$t('header.europeanaHome')"
      data-qa="header"
    >
      <div
        class="header-navbar d-flex justify-content-between flex-wrap"
      >
        <b-button
          v-b-toggle.sidebar
          variant="light-flat"
          class="navbar-toggle collapsed button-icon-only flex-column align-self-center ml-3"
          :aria-label="$t('header.showSidebar')"
          data-qa="hamburger button"
        >
          <span class="icon icon-menu" />
        </b-button>
        <SmartLink
          :destination="{ name: 'index' }"
          class="logo d-inline-flex"
        >
          <img
            :src="logoSrc"
            :alt="$t('homeLinkAlt')"
            data-qa="logo"
          >
        </SmartLink>
        <b-navbar
          class="align-items-center flex-row d-flex p-0"
          role="navigation"
        >
          <PageNavigation
            class="d-none d-lg-flex"
            data-qa="top navigation"
          />
          <b-button
            id="show-search-button"
            data-qa="show search button"
            class="show-search-button button-icon-only icon-search ml-lg-3 mr-3"
            :class="{ 'query-applied': hasQuery }"
            variant="light-flat"
            :aria-label="$t('search.title')"
            @click="toggleSearchBar"
          />
          <SearchSidebarToggleButton />
        </b-navbar>
      </div>
      <div
        v-if="showSearchBar"
        class="search-bar d-flex justify-content-center"
        data-qa="search form wrapper"
      >
        <SearchForm
          parent="page-header"
          :show="showSearchBar"
          :hidable-form="true"
        />
      </div>
    </header>
    <b-sidebar
      id="sidebar"
      bg-variant="white"
      no-header
      backdrop
      backdrop-variant="black"
      :aria-label="$t('header.sideNavigation')"
      lazy
    >
      <b-navbar
        class="sidebar-nav align-items-start flex-column"
        role="navigation"
        :aria-label="$t('header.sideNavigation')"
        data-qa="sidebar navigation"
      >
        <div class="sidebar-header w-100 d-flex align-items-center pl-3">
          <b-button
            v-b-toggle.sidebar
            data-qa="close menu button"
            class="button-icon-only icon-clear"
            variant="light-flat"
            :aria-label="$t('header.closeSidebar')"
          />
          <SmartLink
            :destination="{ name: 'index' }"
            class="logo pl-4 pr-2"
          >
            <img
              :src="logoSrc"
              :alt="$t('homeLinkAlt')"
              width="153"
              height="32"
              class="mw-100"
              data-qa="logo"
            >
          </SmartLink>
        </div>
        <PageNavigation
          sidebar-nav
          class="d-flex flex-column flex-grow-1"
        />
        <div />
      </b-navbar>
    </b-sidebar>
  </div>
</template>

<script>
  import visibleOnScrollDirective from '@europeana/vue-visible-on-scroll';

  import SmartLink from '../generic/SmartLink';
  import PageNavigation from './PageNavigation';
  import SearchSidebarToggleButton from '../search/SearchSidebarToggleButton';

  export default {
    name: 'PageHeader',

    components: {
      SmartLink,
      SearchForm: () => import('../search/SearchForm'),
      PageNavigation,
      SearchSidebarToggleButton
    },

    directives: {
      'visible-on-scroll': visibleOnScrollDirective
    },

    data() {
      return {
        logoSrc: require('@europeana/style/img/logo.svg'),
        windowWidth: 0
      };
    },

    computed: {
      showSearchBar() {
        return this.$store.state.search.showSearchBar;
      },
      hasQuery() {
        return this.$route.query.query;
      }
    },

    methods: {
      toggleSearchBar() {
        this.$store.commit('search/setShowSearchBar', !this.showSearchBar);
      }
    }
  };
</script>

<style lang="scss" scoped>
  @import '@europeana/style/scss/variables';
  @import '@europeana/style/scss/mixins';

  ::v-deep .b-sidebar-backdrop.bg-black {
    background-color: rgb(0 0 0);
    opacity: 0.7;
    width: 100%;
  }

  ::v-deep #sidebar {
    width: 16rem;
    transition: $standard-transition; // fixes header appear/disappear

    @media (min-width: $bp-4k) {
      width: calc(1.5 * 16rem);
    }
  }

  .container-fluid {
    background: $white;
    position: sticky;
    right: 0;
    top: 0;
    left: 0;
    z-index: 1030;
    padding: 0;

    @media (min-width: $bp-large) {
      transition: $standard-transition;
    }

    &:not(.show) {
      ::v-deep #sidebar,
      ::v-deep .b-sidebar-backdrop {
        transform: translateY(3.5rem);
        transition: $standard-transition;

        @media (min-width: $bp-4k) {
          transform: translateY(calc(1.5 * 3.5rem));
        }
      }
    }

    &:not(.show) ::v-deep .search-query,
    &:not(.show) ::v-deep .auto-suggest-dropdown {
      display: none;
    }
  }

  .header-navbar {
    flex-wrap: wrap;
    min-height: 3.5rem;
    height: auto;
    min-width: 11.0625rem;
    box-shadow: $boxshadow-small;
    position: relative;
    z-index: 10;

    @media (min-width: $bp-4k) {
      height: calc(1.5 * 3.5rem);
    }

    .logo {
      transition: 0.3s ease-in-out;

      @media (min-width: $bp-medium) {
        margin: 0 auto 0 0;
        padding-left: 1.5em;
      }

      img {
        margin: auto 0;
        width: auto;
        height: 32px;

        @media (min-width: $bp-4k) {
          height: calc(1.5 * 32px);
        }
      }
    }
  }

  .navbar-toggle {
    font-size: $font-size-extrasmall;
    padding: 0;

    @at-root .xxl-page & {
      @media (min-width: $bp-4k) {
        font-size: $font-size-extrasmall-4k;
        margin-left: 1.5rem !important;
      }
    }

    span {
      transition: $standard-transition;
    }

    &:hover {
      span::before {
        color: $innovationblue;
        transition: $standard-transition;
      }
    }
  }

  .navbar {

    .navbar-nav {
      @media (min-width: $bp-large) {
        padding-top: 0;
        flex-direction: row;
        width: 100%;
      }
    }

    &.sidebar-nav {
      padding: 0 0 1rem;
      min-height: 100%;

      @media (min-width: $bp-4k) {
        padding-bottom: 1.5rem;
      }
      .logo {
        min-width: auto;
      }

      ::v-deep .navbar-nav {
        flex-direction: column;
        width: 100%;
        padding: 0.75rem 0.5rem 4rem;

        @media (min-width: $bp-4k) {
          padding: calc(1.5 * 0.75rem) 0.75rem calc(1.5 * 4rem);
        }
      }
    }

    .show-search-button {
      @media (min-width: $bp-4k) {
        margin-right: 1.5rem !important;
      }
    }
  }

  .sidebar-header {
    height: 3.5rem;

    @media (min-width: $bp-4k) {
      padding-left: 1.5rem !important;
      height: calc(1.5 * 3.5rem);
    }
  }

  .filters-toggle {
    @media (min-width: $bp-medium) {
      display: none;
    }
  }

  .search-bar {
    background-color: $white;
    box-shadow: $boxshadow-light;
  }

  .query-applied {
    position: relative;

    @include status-indicator;
    &::after {
      right: 6px;
      top: 0px;
    }
  }

</style>

<docs lang="md">
  ```jsx
  <PageHeader style="position: relative;"/>
  ```
</docs>
