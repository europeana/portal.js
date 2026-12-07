import { createLocalVue, shallowMount } from '@vue/test-utils';
import sinon from 'sinon';
import BootstrapVue from 'bootstrap-vue';
import VueI18n from 'vue-i18n';

import SearchSwitchFilter from '@/components/search/SearchSwitchFilter';

const localVue = createLocalVue();
localVue.use(BootstrapVue);
localVue.use(VueI18n);

const storeDispatchSpy = sinon.spy();

const factory = (propsData = {}) => {
  return shallowMount(SearchSwitchFilter, {
    localVue,
    i18n: new VueI18n({
      locale: 'en',
      messages: { en: {} },
      silentTranslationWarn: true
    }),
    attachTo: document.body,
    propsData,
    mocks: {
      $store: {
        dispatch: storeDispatchSpy,
        getters: {
          'search/collection': false
        }
      }
    }
  });
};

describe('components/search/SearchSwitchFilter', () => {
  beforeEach(sinon.resetHistory);

  describe('when the value passed in matches the checked value', () => {
    it('is switched on', () => {
      const wrapper = factory({
        value: 'fulltext',
        name: 'api',
        checkedValue: 'fulltext',
        uncheckedValue: 'metadata'
      });

      const switchChecked = wrapper.find('[data-qa="api switch filter"] b-form-checkbox-stub');
      expect(switchChecked.attributes('checked')).toBe('fulltext');
    });
  });

  describe('more info button', () => {
    describe('when a string is provided', () => {
      it('is rendered', () => {
        const wrapper = factory({
          value: 'fulltext',
          name: 'api',
          checkedValue: 'fulltext',
          uncheckedValue: 'metadata',
          tooltip: 'More info'
        });

        const switchChecked = wrapper.find('[data-qa="switch filter more info button"]');
        expect(switchChecked.exists()).toBe(true);
      });
    });
  });

  describe('methods', () => {
    describe('init', () => {
      it('updates localValue from value', () => {
        const wrapper = factory({
          value: 'metadata',
          name: 'api',
          checkedValue: 'fulltext',
          uncheckedValue: 'metadata',
          defaultValue: 'fulltext'
        });
        wrapper.setData({
          localValue: 'fulltext'
        });
        expect(wrapper.vm.localValue).toBe('fulltext');

        wrapper.vm.init();

        expect(wrapper.vm.localValue).toBe('metadata');
      });
    });
  });
});
