import sinon from 'sinon';
import { ref } from 'vue';

const stateStub = ref(null);
const offStub = sinon.stub();
const onStub = sinon.stub();
const toggleStub = sinon.stub();

export const createSwitch = () => {
  return {
    state: stateStub,
    off: offStub,
    on: onStub,
    toggle: toggleStub
  };
};

export const useSwitchable = jest.fn(() => createSwitch);
