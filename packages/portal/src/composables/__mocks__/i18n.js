export const useI18n = jest.fn(() => {
  return {
    locale: 'en',
    t: (key) => key,
    te: () => true,
    tc: (key) => key
  };
});
