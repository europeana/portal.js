import sinon from 'sinon';
const logApmTransactionStub = sinon.stub();

export const useElasticApmReporter = jest.fn(() => ({
  logApmTransaction: logApmTransactionStub
}));
