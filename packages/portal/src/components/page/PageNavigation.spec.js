import { createLocalVue, shallowMount } from '@vue/test-utils';

import BootstrapVue from 'bootstrap-vue';
import PageNavigation from '@/components/page/PageNavigation.vue';

const localVue = createLocalVue();
localVue.use(BootstrapVue);

const factory = ({ propsData = {}, mocks = {} } = {}) => shallowMount(PageNavigation, {
  localVue,
  propsData,
  mocks: {
    $store: { state: { auth: { loggedIn: false } } },
    $t: (key) => key,
    $route: { fullPath: '/fr' },
    ...mocks
  }
});

describe('components/PageNavigation', () => {
  it('renders a list navigation bar', () => {
    const wrapper = factory();
    const navbar = wrapper.find('ul.navbar-nav');

    expect(navbar.isVisible()).toBe(true);
  });

  it('renders a ul for each link group', () => {
    const wrapper = factory();
    const linkGroups = wrapper.findAll('ul');

    expect(linkGroups.length).toBe(1);
  });

  describe('when logged out', () => {
    it('links include a login link', () => {
      const wrapper = factory();

      const loginLink = wrapper.findAll('pagenavlink-stub').filter(link => link.props('link').dataQa === 'log in link').at(0);

      expect(loginLink.exists()).toBe(true);
    });
  });

  describe('when logged in', () => {
    it('renders an account link', () => {
      const wrapper = factory({ mocks: { $store: { state: { auth: { loggedIn: true } } } } });

      const accountLink = wrapper.findAll('pagenavlink-stub').filter(link => link.props('link').dataQa === 'account link').at(0);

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

      const linkGroupLabels = wrapper.findAll('.link-group-label');

      expect(linkGroupLabels.length).toBe(2);
      expect(linkGroupLabels.at(0).text()).toEqual('sideNavigation.collections');
      expect(linkGroupLabels.at(1).text()).toEqual('sideNavigation.about');
    });

    describe('when logged out', () => {
      it('renders a login link with the correct icon', () => {
        const wrapper = factory({ propsData: { sidebarNav: true } });

        const loginLink = wrapper.find('[data-qa="log in link"]');

        expect(loginLink.exists()).toBe(true);
        expect(loginLink.find('span').classes()).toContain('icon-login');
      });
    });

    describe('when logged in', () => {
      it('renders a logout link with the correct icon', () => {
        const wrapper = factory({ propsData: { sidebarNav: true },
          mocks: { $store: { state: { auth: { loggedIn: true } } } } });

        const logoutLink = wrapper.find('[data-qa="log out link"]');

        expect(logoutLink.exists()).toBe(true);
        expect(logoutLink.find('span').classes()).toContain('icon-logout');
      });
    });
  });
});
