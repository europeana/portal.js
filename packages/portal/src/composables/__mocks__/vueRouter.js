import { computed } from 'vue';

export const useRoute = jest.fn(() => computed(() => ({
  query: {}
})));
