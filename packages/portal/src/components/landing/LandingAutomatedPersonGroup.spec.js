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
          name: 'Jim Doe',
          roleMember: 'group id'
        },
        {
          name: 'Joan Doe'
        },
        {
          name: 'John Doe',
          roleChair: 'group id',
          roleMember: 'group id'
        },
        {
          name: 'Jan de Vries',
          roleViceChair: 'group id'
        },
        {
          name: 'Jane Doe',
          roleTreasurer: 'group id'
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
    $route: {},
    $t: (key) => key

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

    await wrapper.vm.fetch();

    expect(contentfulQueryStub.calledWith(sinon.match.object, { groupIdentifier: identifier, locale: 'en-GB', preview: false })).toBe(true);
  });

  it('sets one prioritised role and a label prop for each group member and sorts them by role', async() => {
    const identifier = 'group id';
    const wrapper = factory({ section: { identifier } });

    await wrapper.vm.fetch();

    expect(wrapper.vm.people[0].role).toEqual('roleChair');
    expect(wrapper.vm.people[0].label).toEqual('person.roleChair');
    expect(wrapper.vm.people[1].role).toEqual('roleViceChair');
    expect(wrapper.vm.people[2].role).toEqual('roleTreasurer');
    expect(wrapper.vm.people[3].role).toEqual('roleMember');
    expect(wrapper.vm.people[4].role).toEqual(undefined);
  });
});
