import { ref, onMounted } from 'vue';

export function useContentfulSidebar() {
  const contentfulExtensionSdk = ref(null);
  const entry = ref(null);

  onMounted(() => {
    window.contentfulExtension.init((sdk) => {
      contentfulExtensionSdk.value = sdk;
      if (sdk.location.is(window.contentfulExtension.locations.LOCATION_ENTRY_SIDEBAR)) {
        sdk.window.startAutoResizer();

        entry.value = sdk.entry;
      }
    });
  });

  const showError = (message, error) => {
    if (error?.message) {
      console.error(error.message);
    }
    if (contentfulExtensionSdk.value) {
      contentfulExtensionSdk.value.dialogs.openAlert({
        title: 'Error',
        message
      });
    }
  };

  return {
    sdk: contentfulExtensionSdk,
    entry,
    showError
  };
}
