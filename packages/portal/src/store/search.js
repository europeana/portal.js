export default {
  state: () => ({
    collectionLabel: null,
    loggableInteraction: false,
    queryInputValue: null,
    view: null,
    qasWithSelectedEntityValue: []
  }),

  mutations: {
    setLoggableInteraction(state, value) {
      state.loggableInteraction = value;
    },
    setTotalResults(state, value) {
      state.totalResults = value;
    },
    setView(state, value) {
      state.view = value;
    },
    setCollectionLabel(state, value) {
      state.collectionLabel = value;
    },
    addQasWithSelectedEntityValue(state, value) {
      state.qasWithSelectedEntityValue.push(value);
    },
    setQasWithSelectedEntityValue(state, value) {
      state.qasWithSelectedEntityValue = value;
    },
    setQueryInputValue(state, value) {
      state.queryInputValue = value;
    }
  },

  getters: {
    activeView(state) {
      return state.view || 'grid';
    }
  }
};
