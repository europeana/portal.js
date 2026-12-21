import { createLocalVue } from '@vue/test-utils';
import { shallowMountNuxt } from '@test/utils.js';
import sinon from 'sinon';

import LandingPersonSection from '@/components/landing/LandingPersonSection.vue';

const localVue = createLocalVue();

const contentfulResponse = {
  data: {
    personGroupCollection: {
      items: [
        {
          name: 'second'
        }
      ]
    }
  }
};
const contentfulQueryStub = sinon.stub();
contentfulQueryStub.resolves(contentfulResponse);

const factory = (propsData) => shallowMountNuxt(LandingPersonSection, {
  localVue,
  propsData,
  mocks: {
    $contentful: {
      query: contentfulQueryStub
    },
    $i18n: {
      localeProperties: {
        iso: 'en-GB'
      }
    },
    $route: {
      query: {}
    }
  },
  stubs: ['b-container']
});

describe('components/landing/LandingPersonSection', () => {
  afterEach(sinon.resetHistory);
  afterAll(sinon.reset);

  describe('with all the people for the section passed in the props data', () => {
    it('displays the person section', () => {
      const propsData = { section: { identifier: 'sectionID', '__typename': 'PersonGroup', hasPartCollection: { items: [{ name: 'first' }] } } };
      const wrapper = factory(propsData);

      const stubbedSection = wrapper.find('.person-section-container');

      expect(contentfulQueryStub.called).toBe(false);
      expect(stubbedSection.exists()).toBe(true);
    });
  });

  describe('when additional people need to be fetched', () => {
    it('fetches the extra people from contentful', async() => {
      const propsData = { section: { identifier: 'sectionID' } };
      const wrapper = factory(propsData);

      const stubbedSection = wrapper.find('.person-section-container');
      await wrapper.vm.fetch();
      expect(contentfulQueryStub.calledWith(sinon.match.object, { identifier: 'sectionID', locale: 'en-GB', preview: false })).toBe(true);
      expect(stubbedSection.exists()).toBe(true);
    });
  });
});
