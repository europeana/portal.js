import { createLocalVue, shallowMount } from '@vue/test-utils';
import PersonSection from '@/components/person/PersonSection.vue';

const localVue = createLocalVue();

const testProps = {
  identifier: 'Staff',
  people: [
    {
      image: {
        url: 'https://images.ctfassets.net/asset',
        width: 400,
        height: 600
      },
      name: 'Frida Kahlo',
      title: 'painter'
    },
    {
      name: 'Another person',
      title: 'job title',
      role: 'roleChair',
      label: 'Chair'
    },
    {
      name: 'A senior person',
      title: 'Manager'
    }
  ],
  title: 'example title',
  description: 'example description _markup_'
};

const factory = (propsData = testProps) => shallowMount(PersonSection, {
  localVue,
  propsData,
  mocks: {
    $t: (key) => key
  }
});

describe('components/content/PersonSection', () => {
  it('displays a title and description when present', () => {
    const wrapper = factory();

    expect(wrapper.find('h2').text()).toContain('example title');
    expect(wrapper.find('p').text()).toContain('example description markup');
  });

  it('displays cards for each person', () => {
    const wrapper = factory();

    const cards = wrapper.findAll('personcard-stub');

    expect(cards.length).toEqual(3);
  });

  it('allows overwriting the title element type', () => {
    const wrapper = factory({ ...testProps, titleTag: 'h4' });

    const titleElement = wrapper.findAll('h4');

    expect(titleElement.exists()).toEqual(true);
  });

  describe('when person has a label', () => {
    it('renders the label', () => {
      const wrapper = factory();

      const cards = wrapper.findAll('personcard-stub');

      expect(cards.at(1).attributes('label')).toEqual('Chair');
    });
  });

  describe('when person has no label but this is Staff section', () => {
    it('renders title as label', () => {
      const wrapper = factory();

      const cards = wrapper.findAll('personcard-stub');

      expect(cards.at(2).attributes('label')).toEqual('Manager');
    });
  });
});

