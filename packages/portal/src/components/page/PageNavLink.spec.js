import { createLocalVue, shallowMount } from '@vue/test-utils';

// import BootstrapVue from 'bootstrap-vue';
import PageNavLink from '@/components/page/PageNavLink.vue';

const localVue = createLocalVue();
// localVue.use(BootstrapVue);
const links = [
  { url: '/example', icon: 'info', text: 'Test Link' },
  { url: '/', icon: 'home', text: 'Home' },
  { url: '/collections', icon: 'collections', text: 'Collections' },
  { url: '/stories', icon: 'stories', text: 'Stories' },
  { url: '/share-your-collections', icon: 'institution', text: 'Share your collections' },
  { url: '/educators', icon: 'school', text: 'Educators' },
  { url: '/research', icon: 'academia', text: 'Research' },
  { url: '/partners', icon: 'partner', text: 'Partners' },
  { url: '/about-us', icon: 'info', text: 'About' },
  { url: '/help', icon: 'help', text: 'Help' },
  { url: '/feature-ideas', icon: 'feature-ideas', text: 'Feature ideas' },
  { url: '/account', icon: 'account', text: 'Account', dataQa: 'account link' }
];
const factory = ({ propsData = {}, mocks = {} } = {}) => shallowMount(PageNavLink, {
  localVue,
  propsData,
  mocks: {
    $t: (key) => key,
    localePath: code => window.location.href + code,
    ...mocks
  },
  stubs: ['b-link']
});

describe('components/PageNavLink', () => {
  it('renders a list item with link', () => {
    const wrapper = factory({ propsData: { link: links[0] } });
    const item = wrapper.find('li.nav-item b-link-stub');

    expect(item.exists()).toBe(true);
  });

  describe('when the sidebarNav prop is set to true', () => {
    it('renders the icon specified on each link', () => {
      links.forEach(link => {
        const wrapper = factory({ propsData: { link, sidebarNav: true } });
        const linkIcon = wrapper.find('b-link-stub span');

        expect(linkIcon.classes()).toContain(`icon-${link.icon}`);
      });
    });
  });
});
