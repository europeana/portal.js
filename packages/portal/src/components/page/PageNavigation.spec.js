import { createLocalVue, shallowMount } from '@vue/test-utils';

import BootstrapVue from 'bootstrap-vue';
import PageNavigation from '@/components/page/PageNavigation.vue';

const localVue = createLocalVue();
localVue.use(BootstrapVue);

const factory = ({ propsData = {}, mocks = {} } = {}) => shallowMount(PageNavigation, {
  localVue,
  propsData,
  mocks: {
    $features: {},
    $store: { state: { auth: { loggedIn: false } } },
    $t: (key) => key,
    localePath: code => window.location.href + code,
    $route: { fullPath: '/fr' },
    ...mocks
  }
});

describe('components/PageNavigation', () => {
  it('retrieves the correct navigation data', () => {
    const wrapper = factory();
    const links = wrapper.find('[data-qa="main navigation"]');

    expect(links.html().includes('header.navigation.collections')).toBe(true);
  });

  it('renders a ul for each link group', () => {
    const wrapper = factory();
    const linkGroups = wrapper.findAll('ul');

    expect(linkGroups.length).toBe(1);
  });

  describe('when logged out', () => {
    it('renders a login link', () => {
      const wrapper = factory();

      const loginLink = wrapper.find('[data-qa="log in link"]');

      expect(loginLink.exists()).toBe(true);
    });
  });

  describe('when logged in', () => {
    it('renders an account link', () => {
      const wrapper = factory({ mocks: { $store: { state: { auth: { loggedIn: true } } } } });

      const accountLink = wrapper.find('[data-qa="account link"]');

      expect(accountLink.exists()).toBe(true);
    });
  });

  describe('when the sidebarNav prop is set to true', () => {
    it('renders a ul for each link group', () => {
      const wrapper = factory({ propsData: { sidebarNav: true } });
      const linkGroups = wrapper.findAll('ul');

      expect(linkGroups.length).toBe(3);
    });

    it('renders a heading per group when a key is set', () => {
      const wrapper = factory({ propsData: { sidebarNav: true } });

      const linkGroupLabels = wrapper.findAll('h2');

      expect(linkGroupLabels.length).toBe(2);
      expect(linkGroupLabels.at(0).text()).toEqual('sideNavigation.collections');
      expect(linkGroupLabels.at(1).text()).toEqual('sideNavigation.about');
    });

    it('renders an icon for each link', () => {
      const wrapper = factory({ propsData: { sidebarNav: true } });

      const linkGroupLinks = wrapper.findAll('b-link-stub');
      const linkGroupLinksIcons = wrapper.findAll('b-link-stub span');

      expect(linkGroupLinks.length).toBe(linkGroupLinksIcons.length);
      expect(linkGroupLinksIcons.at(0).classes()).toContain('icon-home');
    });

    describe('when logged out', () => {
      it('renders a login link', () => {
        const wrapper = factory({ propsData: { sidebarNav: true } });

        const loginLink = wrapper.find('[data-qa="log in link"]');

        expect(loginLink.exists()).toBe(true);
      });
    });

    describe('when logged in', () => {
      it('renders a logout link', () => {
        const wrapper = factory({ propsData: { sidebarNav: true },
          mocks: { $store: { state: { auth: { loggedIn: true } } } } });

        const logoutLink = wrapper.find('[data-qa="log out link"]');

        expect(logoutLink.exists()).toBe(true);
      });
    });
  });
});
