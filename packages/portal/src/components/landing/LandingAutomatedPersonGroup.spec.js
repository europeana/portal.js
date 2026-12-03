import { createLocalVue, shallowMount } from '@vue/test-utils';

import LandingAutomatedPersonGroup from '@/components/landing/LandingAutomatedPersonGroup.vue';

const localVue = createLocalVue();

const testPropsData = {
  section: { headline: 'This is a headline' }
};

const factory = (propsData = testPropsData) => shallowMount(LandingAutomatedPersonGroup, {
  localVue,
  propsData
});

describe('components/landing/LandingAutomatedPersonGroup', () => {
  it('renders a person section', () => {
    const wrapper = factory();

    const personSection = wrapper.find('landingpersonsection-stub');

    expect(personSection.exists()).toBe(true);
  });
});
