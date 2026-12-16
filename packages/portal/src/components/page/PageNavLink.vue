<template>
  <li
    class="nav-item"
    :class="{ 'sidebar-nav-item': sidebarNav }"
  >
    <b-link
      :to="link.to || localePath(link.url)"
      :target="null"
      :data-qa="link.dataQa"
      class="nav-link"
    >
      <span
        v-if="sidebarNav && link.icon"
        :class="['nav-link-icon', `icon-${link.icon}`]"
      />
      {{ link.text }}
    </b-link>
  </li>
</template>

<script>
  export default {
    name: 'PageNavLink',

    props: {
      link: {
        type: Object,
        required: true
      },
      sidebarNav: {
        type: Boolean,
        default: false
      }
    }
  };
</script>

<style lang="scss" scoped>
  @import '@europeana/style/scss/variables';
  @import '@europeana/style/scss/icon-font';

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
