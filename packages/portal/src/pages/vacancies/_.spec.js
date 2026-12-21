import { createLocalVue } from '@vue/test-utils';
import { shallowMountNuxt } from '@test/utils.js';
import sinon from 'sinon';

import VacanciesPage from '@/pages/vacancies/_';

const localVue = createLocalVue();

const contentfulQueryStub = sinon.stub();

const pageData = [{
  title: 'Finance manager',
  description: 'Pays the bills',
  image: {
    description: 'example image description',
    url: 'https://example.org/image.jpg'
  }
}];

const response = (data) => ({
  data: {
    jobPostingCollection: {
      items: data
    }
  }
});

const defaultData = {
  page: pageData[0]
};

const factory = ({ contentfulResponseData = pageData, data = defaultData, mocks = {} } = {}) => {
  contentfulQueryStub.resolves(response(contentfulResponseData));

  return shallowMountNuxt(VacanciesPage, {
    localVue,
    data() {
      return {
        ...data
      };
    },
    mocks: {
      $contentful: {
        query: contentfulQueryStub
      },
      $error: sinon.spy(),
      $i18n: { localeProperties: { iso: 'en-GB' } },
      $route: {
        params: { pathMatch: 'finance-manager' },
        query: {}
      },
      $t: (key) => key,
      $d: (date) => date,
      ...mocks
    },
    stubs: [
      'ErrorMessage',
      'LoadingSpinner',
      // 'AuthoredHead',
      'b-container',
      'b-row',
      'b-col',
      'b-button'
    ]
  });
};

describe('pages/vacancies/_', () => {
  afterEach(() => {
    sinon.resetHistory();
    sinon.resetBehavior();
  });
  afterAll(sinon.restore);

  describe('fetchContentfulEntry', () => {
    it('fetches the content from Contentful', async() => {
      const wrapper = factory();

      await wrapper.vm.fetchContentfulEntry();

      expect(contentfulQueryStub.calledWith(
        sinon.match((ast) => ast?.definitions?.[0]?.name?.value === 'JobPostingPage'),
        {
          identifier: 'finance-manager',
          locale: 'en-GB',
          preview: false
        }
      )).toBe(true);
      expect(wrapper.vm.page).toEqual(pageData[0]);
    });

    it('throws Not Found when no job posting page exists', async() => {
      const wrapper = factory({
        contentfulResponseData: []
      });

      await expect(wrapper.vm.fetchContentfulEntry()).rejects.toThrow('Not Found');
    });
  });

  describe('fetch', () => {
    it('sets the social media image and alt text', async() => {
      const wrapper = factory();

      await wrapper.vm.fetch();

      expect(wrapper.vm.socialMediaImage).toEqual(pageData[0].image);
      expect(wrapper.vm.socialMediaImageAlt).toBe(pageData[0].image.description);
    });

    it('falls back to the primary image of the page', async() => {
      const primaryImage = {
        description: 'primary image',
        image: {
          description: 'primary image',
          url: 'https://example.org/primaryimage.jpg'
        }
      };
      const wrapper = factory({
        contentfulResponseData: [{
          title: 'Designer',
          primaryImageOfPage: primaryImage
        }]
      });

      await wrapper.vm.fetch();

      expect(wrapper.vm.socialMediaImage).toEqual(primaryImage.image);
      expect(wrapper.vm.socialMediaImageAlt).toBe(primaryImage.image.description);
    });

    it('uses an empty alt text when the image has no description', async() => {
      const wrapper = factory({
        contentfulResponseData: [{
          title: 'Developer', description: 'Write code.'
        }]
      });

      await wrapper.vm.fetch();

      expect(wrapper.vm.socialMediaImage).toBeNull();
      expect(wrapper.vm.socialMediaImageAlt).toBe('');
    });

    it('sends Not Found errors to the page error handler', async() => {
      const wrapper = factory({
        contentfulResponseData: [],
        mocks: { $error: sinon.stub() }
      });

      await wrapper.vm.fetch();

      expect(wrapper.vm.$error.calledWith(404, { scope: 'page' })).toBe(true);
    });
  });

  describe('pageMeta', () => {
    it('contains the page title, description, type, image and image alt text', () => {
      const wrapper = factory({
        data: {
          page: pageData[0],
          socialMediaImage: pageData[0].image,
          socialMediaImageAlt: pageData[0].image.description
        }
      });

      expect(wrapper.vm.pageMeta).toEqual({
        title: pageData[0].title,
        description: pageData[0].description,
        ogType: 'article',
        ogImage: pageData[0].image,
        ogImageAlt: pageData[0].image.description
      });
    });
  });

  describe('template', () => {
    it('renders the page content after fetching', async() => {
      const wrapper = factory();

      await wrapper.vm.fetch();

      expect(wrapper.find('authoredhead-stub').exists()).toBe(true);
    });
  });
});
