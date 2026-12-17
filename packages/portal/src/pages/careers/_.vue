<template>
  <div class="page text-page xxl-page">
    <LoadingSpinner
      v-if="$fetchState.pending"
      class="flex-md-row py-4 text-center"
    />
    <ErrorMessage
      v-else-if="$fetchState.error"
      data-qa="error message container"
      :error="$fetchState.error"
      :show-message="false"
    />
    <template
      v-else
    >
      <div>{{ page }}</div>
    </template>
  </div>
</template>

<script>
  import LoadingSpinner from '@/components/generic/LoadingSpinner';
  import pageMetaMixin from '@/mixins/pageMeta';
  import jobPostingPageGraphql from '@/graphql/queries/jobPostingPage.graphql';

  export default {
    name: 'CareersPage',

    components: {
      ErrorMessage: () => import('@/components/error/ErrorMessage'),
      LoadingSpinner
    },

    mixins: [
      pageMetaMixin
    ],

    data() {
      return {
        page: {},
        socialMediaImage: null,
        socialMediaImageAlt: null
      };
    },

    async fetch() {
      try {
        await this.fetchContentfulEntry();
      } catch (e) {
        if (e.message === 'Not Found') {
          this.$error(404, { scope: 'page' });
        } else {
          throw (e);
        }
      }

      this.socialMediaImage = this.page.image || this.page.primaryImageOfPage?.image || null;
      this.socialMediaImageAlt = this.socialMediaImage?.description || '';
    },

    computed: {
      pageMeta() {
        return {
          title: this.page.title,
          description: this.page.description,
          ogType: 'article',
          ogImage: this.socialMediaImage,
          ogImageAlt: this.socialMediaImageAlt
        };
      }
    },

    methods: {
      async fetchContentfulEntry() {
        const variables = {
          identifier: this.$route.params.pathMatch,
          locale: this.$i18n.localeProperties.iso,
          preview: this.$route.query.mode === 'preview'
        };

        const response = await this.$contentful.query(jobPostingPageGraphql, variables);
        const data = response.data;

        if (data.jobPostingCollection.items.length === 0) {
          throw new Error('Not Found');
        } else {
          this.page = data.jobPostingCollection.items[0];
        }
      }
    }
  };
</script>
