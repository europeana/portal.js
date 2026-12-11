<template>
  <div class="person-card text-center position-relative">
    <ImageOptimised
      v-if="!imageError && image?.url"
      :src="image?.url"
      :width="image?.width"
      :height="image?.height"
      :content-type="image?.contentType"
      :contentful-image-crop-presets="contentfulImageCropPresets"
      :picture-source-media-resolutions="[1, 2]"
      :lazy="lazy"
      class="person-image"
      @error="imageNotFound"
    />
    <span
      v-else
      class="icon-person-placeholder person-fallback-image mx-auto"
    />
    <div
      v-if="renderButtons"
      class="buttons-overlay position-absolute w-100 mx-auto"
    >
      <!-- TODO: use PersonContactLinks? -->
      <SmartLink
        v-if="email"
        v-b-tooltip.top="{
          title: emailLabel,
          container: '#landing-tooltip-container'
        }"
        class="btn btn-light-flat email-btn"
        :destination="`mailto:${email}`"
        :hide-external-icon="true"
        :aria-label="emailLabel"
      >
        <span
          class="icon-email d-inline-flex align-items-center justify-content-center"
        />
      </SmartLink>
      <SmartLink
        v-if="linkedInProfile"
        v-b-tooltip.top="{
          title: linkedInLabel,
          container: '#landing-tooltip-container'
        }"
        class="btn btn-light-flat linkedin-btn"
        :destination="linkedInProfile"
        :hide-external-icon="true"
        :aria-label="linkedInLabel"
      >
        <span
          class="icon-linkedin-circle d-inline-flex align-items-center justify-content-center"
        />
      </SmartLink>
    </div>
    <p
      v-if="name"
      class="person-name mb-1"
    >
      {{ name }}
    </p>
    <p
      v-if="label"
      class="person-label mb-0"
    >
      {{ label }}
    </p>
  </div>
</template>

<script>
  import SmartLink from '@/components/generic/SmartLink';
  import ImageOptimised from '@/components/image/ImageOptimised';

  export default {
    components: {
      SmartLink,
      ImageOptimised
    },

    props: {
      /**
       * Image object
       * Expected props: url, width, height, contentType
       */
      image: {
        type: Object,
        default: null
      },
      /**
       * Name of the person
       */
      name: {
        type: String,
        default: null
      },
      /**
       * Label of the person, e.g. role or title
       */
      label: {
        type: String,
        default: null
      },
      /**
       * Email of the person
       */
      email: {
        type: String,
        default: null
      },
      /**
       * Website link, if it is a LinkedIn URL
       * it will display via an icon button.
       */
      website: {
        type: String,
        default: null
      },
      /**
       * If `true`, image will be lazy-loaded
       */
      lazy: {
        type: Boolean,
        default: true
      },
      /**
       * Show or hide person contact buttons
       */
      showContactButtons: {
        type: Boolean,
        default: true
      }
    },

    data() {
      return {
        contentfulImageCropPresets: {
          small: { w: 120, h: 120, fit: 'fill', f: 'face', r: 100 }
        },
        imageError: false,
        emailLabel: this.$t('actions.email'),
        linkedInLabel: this.$t('actions.linkedIn')
      };
    },
    computed: {
      linkedInProfile() {
        return this.isLinkedInUrl(this.website) ? this.website : undefined;
      },
      contactDataExists() {
        return this.email || this.linkedInProfile;
      },
      renderButtons() {
        return this.showContactButtons && this.contactDataExists;
      }
    },

    methods: {
      imageNotFound() {
        this.imageError = true;
      },
      isLinkedInUrl(url) {
        return /^http(s):\/\/www\.linkedin\.com/.test(url);
      }
    }
  };
</script>

<style lang="scss" scoped>
@import '@europeana/style/scss/variables';

.person-card {
  --bp-4k-increment: 1.5;

  width: 10.25rem;

  @media (min-width: $bp-extralarge) {
    width: 14.375rem;
  }

  @media (min-width: $bp-4k) {
    width: calc(var(--bp-4k-increment) * 14.375rem);
  }
}

.person-name {
  font-weight: 600;
  font-size: $font-size-base;
  word-wrap: anywhere;

  @media (min-width: $bp-4k) {
    font-size: calc(var(--bp-4k-increment) * $font-size-base);
  }
}

.person-label {
  color: $darkgrey;
  font-size: $font-size-small;
  text-transform: uppercase;

  @media (min-width: $bp-4k) {
    font-size: calc(var(--bp-4k-increment) * $font-size-small);
  }
}

.person-image {
  ::v-deep img {
    width: 7.5rem;
    height: 7.5rem;
    margin-bottom: 0.875rem;
    border-radius: 50%;

    @media (min-width: $bp-4k) {
      width: calc(var(--bp-4k-increment) * 7.5rem);
      height: calc(var(--bp-4k-increment) * 7.5rem);
      margin-bottom: calc(var(--bp-4k-increment) * 0.875rem);
    }
  }
}

.buttons-overlay {
  top: 6.5rem;
  left: 0;
  right: 0;

  @media (min-width: $bp-4k) {
    top: calc(var(--bp-4k-increment) * 6.5rem);
  }

  .btn {
    background-color: transparent;
    line-height: 1rem;

    @media (min-width: $bp-4k) {
      line-height: calc(var(--bp-4k-increment) * 1rem);
    }

    span {
      background-color: $white;
      line-height: 1rem;

      @media (min-width: $bp-4k) {
        line-height: calc(var(--bp-4k-increment) * 1rem);
      }
    }

    &.email-btn {
      font-size: 1.125rem;
      padding: 0.125rem;

      @media (min-width: $bp-4k) {
        font-size: calc(var(--bp-4k-increment) * 1.125rem);
        padding: calc(var(--bp-4k-increment) * 0.125rem);
      }

      span {
        border-radius: $border-radius-small;
        width: 1.125rem;
        height: 1rem;

        @media (min-width: $bp-4k) {
          border-radius: calc(var(--bp-4k-increment) * $border-radius-small);
          width: calc(var(--bp-4k-increment) * 1.125rem);
          height: calc(var(--bp-4k-increment) * 1rem);
        }
      }
    }

    &.linkedin-btn {
      font-size: 1.25rem;
      padding: 0.0625rem;

      @media (min-width: $bp-4k) {
        font-size: calc(var(--bp-4k-increment) * 1.25rem);
        padding: calc(var(--bp-4k-increment) * 0.0625rem);
      }

      span {
        border-radius: 50%;
        width: 1.25rem;
        height: 1.25rem;

        @media (min-width: $bp-4k) {
          width: calc(var(--bp-4k-increment) * 1.25rem);
          height: calc(var(--bp-4k-increment) * 1.25rem);
        }
      }
    }
  }
}

.person-fallback-image {
  background: $darkgrey-light;
  color: $middlegrey;
  display: block;
  width: 7.5rem;
  height: 7.5rem;
  border-radius: 50%;
  font-size: 5.5rem;
  align-content: center;
  margin-bottom: 0.875rem;

  @media (min-width: $bp-4k) {
    font-size: calc(var(--bp-4k-increment) * 5.5rem);
    width: calc(var(--bp-4k-increment) * 7.5rem);
    height: calc(var(--bp-4k-increment) * 7.5rem);
    margin-bottom: calc(var(--bp-4k-increment) * 0.875rem);
  }
}
</style>

<docs lang="md">
```jsx
  <PersonCard
    :image="people[0].image"
    :name="people[0].name"
    :role="people[0].role"
  />
```

With buttons
```jsx
  <PersonCard
    :image="people[0].image"
    :name="people[0].name"
    :role="people[0].role"
    :email="people[0].email"
    :website="people[0].website"
  />
```

With email button
```jsx
  <PersonCard
    :image="people[0].image"
    :name="people[0].name"
    :role="people[0].role"
    :email="people[0].email"
  />
```

With fallback image
```jsx
  <PersonCard
    :name="people[1].name"
    :role="people[1].role"
  />
```

With fallback image and buttons
```jsx
  <PersonCard
    :name="people[1].name"
    :role="people[1].role"
    :email="people[1].email"
    :website="people[1].website"
  />
```
</docs>
