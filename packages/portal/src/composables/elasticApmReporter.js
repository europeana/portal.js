import { getCurrentInstance, onMounted, readonly, ref } from 'vue';

export const useElasticApmReporter = () => {
  // TODO: refactor to support multiple transactions, in an array, mainly
  //       for SSR where they don't get logged immediately
  let transaction = ref(null);

  const apm = getCurrentInstance()?.proxy?.$root?.$apm;
  const session = getCurrentInstance()?.proxy?.$root?.$session;

  const logApmTransaction = async(value) => {
    if (!apm) {
      return;
    }

    if (value) {
      transaction.value = value;
    }

    if (!process.client) {
      return;
    }

    if (!transaction.value?.name) {
      return;
    }

    const labels = {
      ...(transaction.value.labels || {})
    };
    if (session?.id) {
      labels['session_id'] = session.id;
    }

    const apmTransaction = apm.startTransaction(transaction.value.name, 'user-interaction');
    apmTransaction?.addLabels(labels);

    // wait a moment as otherwise the transaction is too fast and the APM
    // agent appears to discard it
    const delay = () => new Promise(resolve => {
      setTimeout(resolve, 100);
    });
    await delay();

    apmTransaction?.end();
    transaction.value = null;
  };

  onMounted(() => {
    logApmTransaction();
  });

  return {
    apmTransaction: readonly(transaction),
    logApmTransaction
  };
};
