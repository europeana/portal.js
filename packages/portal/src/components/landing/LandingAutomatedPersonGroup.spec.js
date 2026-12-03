import { createLocalVue } from '@vue/test-utils';
import { shallowMountNuxt } from '@test/utils.js';
import sinon from 'sinon';

import LandingAutomatedPersonGroup from '@/components/landing/LandingAutomatedPersonGroup.vue';

const localVue = createLocalVue();
const contentfulResponse = {
  data: {
    zohoContactCollection: {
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
const testPropsData = {
  section: { headline: 'This is a headline' }
};

const factory = (propsData = testPropsData) => shallowMountNuxt(LandingAutomatedPersonGroup, {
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
    $route: {}
  }
});

describe('components/landing/LandingAutomatedPersonGroup', () => {
  it('renders a person section', () => {
    const wrapper = factory();

    const personSection = wrapper.find('landingpersonsection-stub');

    expect(personSection.exists()).toBe(true);
  });

  it('fetches people by the group identifier', async() => {
    const identifier = 'sectionID';
    const wrapper = factory({ section: { identifier } });
    console.log('wrapper', wrapper.vm.section);
    await wrapper.vm.fetch();
    expect(contentfulQueryStub.calledWith(sinon.match.object, { groupIdentifier: identifier, locale: 'en-GB', preview: false })).toBe(true);
  });
});
