import { getCurrentInstance } from 'vue';

export const useI18n = () => getCurrentInstance()?.proxy?.$root?.$i18n || {};
