import { getCurrentInstance, readonly, ref } from 'vue';

const createSwitch = () => {
  const state = ref(null);

  const on = () => {
    state.value = true;
  };

  const off = () => {
    state.value = false;
  };

  const toggle = () => {
    state.value ? off() : on();
  };

  return {
    state: readonly(state),
    off,
    on,
    toggle
  };
};

export const useSwitchable = (name) => {
  const root = getCurrentInstance().proxy.$root;
  root.$switches ||= {};
  root.$switches[name] ||= createSwitch(name);

  return root.$switches[name];
};
