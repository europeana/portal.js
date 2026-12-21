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
    <div
      v-else
    >
      <AuthoredHead
        :title="page.title"
        :hero="page.primaryImageOfPage"
        :context-label="$t('vacancy.vacancy')"
      >
        <template #description>
          <p
            v-if="page.baseSalary"
            class="subtitle mb-2"
          >
            {{ `${$t('vacancy.eur')} ${page.baseSalary}` }}
          </p>
          <p
            v-if="page.employmentType"
            class="subtitle mb-2"
          >
            {{ ` ${$t('vacancy.type')}: ${page.employmentType}` }}
          </p>
        </template>
      </AuthoredHead>
      <b-container
        class="footer-margin"
      >
        <b-row class="justify-content-center">
          <b-col
            cols="12"
            class="col-lg-8"
          >
            <article>
              <div class="d-flex flex-wrap align-items-center">
                <ShareButton class="mr-4 mb-4" />
                <ShareSocialModal />
              </div>
              <div
                class="authored-section"
                data-qa="authored section"
              >
                <b-row tag="section">
                  <b-col
                    class="col-12 col-lg-9"
                  >
                    <template v-if="page.validThrough">
                      <h2 class="info-label">
                        {{ $t('vacancy.applicationDeadline') }}
                      </h2>
                      <p>
                        {{ $d(new Date(page.validThrough), 'numeric', $i18n.localeProperties.iso) }}
                      </p>
                    </template>
                    <template v-if="page.datePosted">
                      <h2 class="info-label">
                        {{ $t('vacancy.vacancyPosted') }}
                      </h2>
                      <p>
                        {{ $d(new Date(page.datePosted), 'numeric', $i18n.localeProperties.iso) }}
                      </p>
                    </template>
                    <template v-if="page.jobLocation">
                      <h2 class="info-label">
                        {{ $t('vacancy.location') }}
                      </h2>
                      <p>
                        {{ page.jobLocation }}
                      </p>
                    </template>
                  </b-col>
                </b-row>
                <ContentSection
                  v-for="(section, index) in (page.hasPartCollection?.items || [])"
                  :key="index"
                  :section="section"
                  :rich-text-is-card="false"
                />
              </div>
            </article>
          </b-col>
        </b-row>
      </b-container>
    </div>
  </div>
</template>

<script>
  import AuthoredHead from '@/components/authored/AuthoredHead';
  import ContentSection from '@/components/content/ContentSection';
  import LoadingSpinner from '@/components/generic/LoadingSpinner';
  import ShareButton from '@/components/share/ShareButton';
  import ShareSocialModal from '@/components/share/ShareSocialModal';
  import pageMetaMixin from '@/mixins/pageMeta';
  import jobPostingPageGraphql from '@/graphql/queries/jobPostingPage.graphql';

  export default {
    name: 'CareersPage',

    components: {
      AuthoredHead,
      ContentSection,
      ErrorMessage: () => import('@/components/error/ErrorMessage'),
      LoadingSpinner,
      ShareButton,
      ShareSocialModal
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

<style lang="scss" scoped>
  @import '@europeana/style/scss/variables';

  .info-label {
    font-size: $font-size-medium;
    font-weight: 600;
    margin-bottom: 0.325rem;
  }

  .xxl-page .col {
    max-width: 58.25rem;
  }
</style>
