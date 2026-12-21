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
  stubs: {
    'b-container': true,
    'PersonSection': {
      props: {
        people: {
          type: Array,
          required: true
        }
      },
      template: `
        <ul>
          <li
            v-for="(person, index) in people"
            :key="index"
          >
            <span class="name">{{ person.name }}</span>
            <span class="label">{{ person.label }}</span>
          </li>
        </ul>
      `
    }
  }
});

describe('components/landing/LandingPersonSection', () => {
  afterEach(sinon.resetHistory);
  afterAll(sinon.reset);

  describe('with all the people for the section passed in the props data', () => {
    it('displays the person section', () => {
      const propsData = { section: { identifier: 'sectionID', '__typename': 'PersonGroup', hasPartCollection: { total: 1, items: [{ name: 'first' }] } } };
      const wrapper = factory(propsData);

      const stubbedSection = wrapper.find('.person-section-container');

      expect(contentfulQueryStub.called).toBe(false);
      expect(stubbedSection.exists()).toBe(true);
    });
  });

  describe('when additional people need to be fetched', () => {
    it('fetches the extra people from contentful', async() => {
      const propsData = { section: { identifier: 'sectionID', hasPartCollection: { total: 2, items: [{ name: 'first' }] } } };
      const wrapper = factory(propsData);

      const stubbedSection = wrapper.find('.person-section-container');
      await wrapper.vm.fetch();
      expect(contentfulQueryStub.calledWith(sinon.match.object, { identifier: 'sectionID', locale: 'en-GB', preview: false, skip: 1 })).toBe(true);
      expect(stubbedSection.exists()).toBe(true);
    });
  });

  describe('label', () => {
    describe('when present on person entry', () => {
      describe('when displaying the Staff section', () => {
        it('is used', () => {
          const propsData = { section: { identifier: 'Staff', hasPartCollection: { total: 1, items: [{ title: 'Manager', label: 'Chair' }] } } };
          const wrapper = factory(propsData);

          const labelSpan = wrapper.find('.person-section-container span.label');

          expect(labelSpan.text()).toBe('Chair');
        });
      });

      describe('when displaying a section other than Staff', () => {
        it('is used', () => {
          const propsData = { section: { identifier: 'EAF Steering Group', hasPartCollection: { total: 1, items: [{ title: 'Manager', label: 'Chair' }] } } };
          const wrapper = factory(propsData);

          const labelSpan = wrapper.find('.person-section-container span.label');

          expect(labelSpan.text()).toBe('Chair');
        });
      });
    });

    describe('when not present on person entry', () => {
      describe('when displaying the Staff section', () => {
        it('supplies the job title as label', () => {
          const propsData = { section: { identifier: 'Staff', hasPartCollection: { total: 1, items: [{ title: 'Manager' }] } } };
          const wrapper = factory(propsData);

          const labelSpan = wrapper.find('.person-section-container span.label');

          expect(labelSpan.text()).toBe('Manager');
        });
      });

      describe('when displaying a section other than Staff', () => {
        it('does not supply the job title as label', () => {
          const propsData = { section: { identifier: 'EAF Steering Group', hasPartCollection: { total: 1, items: [{ title: 'Manager' }] } } };
          const wrapper = factory(propsData);

          const labelSpan = wrapper.find('.person-section-container span.label');

          expect(labelSpan.text()).toBe('');
        });
      });
    });
  });
});
