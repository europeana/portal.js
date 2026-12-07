import { createLocalVue, shallowMount } from '@vue/test-utils';
import { fakeContentfulExtension } from '@test/utils.js';

import { useContentfulSidebar } from './sidebar.js';

const component = {
  template: '<div/>',
  setup() {
    const { sdk, entry, showError } = useContentfulSidebar();
    return { sdk, entry, showError };
  }
};

const factory = () => shallowMount(component, {
  localVue: createLocalVue()
});

describe('@/composables/contentful/sidebar', () => {
  const entryFields = ['name', 'url'];
  beforeAll(() => {
    window.contentfulExtension = fakeContentfulExtension({ entryFields });
  });

  describe('on mounted', () => {
    it('sets entry with all expected fields from the SDK', async() => {
      const wrapper = factory();

      const entry = wrapper.vm.entry;

      expect(Object.keys(entry.fields)).toEqual(entryFields);
    });
  });

  describe('showError', () => {
    it('uses a contentful dialog to show the error', () => {
      const wrapper = factory();

      wrapper.vm.showError('this is the message');

      expect(wrapper.vm.sdk.dialogs.openAlert.calledWith({ title: 'Error', message: 'this is the message' })).toBe(true);
    });
  });
});
