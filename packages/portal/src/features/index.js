import snakeCase from 'lodash-es/snakeCase.js';
import featureToggles from './toggles.js';

export const featureIsEnabled = (name) => {
  const envKey = `ENABLE_${snakeCase(name).toUpperCase()}`;
  return valueIsTruthy(process.env[envKey]);
};

export const valueIsTruthy = (value) => Boolean(Number(value));

export default () => featureToggles
  .reduce((memo, featureToggle) => Object.assign(memo, {
    [featureToggle.name]: featureIsEnabled(featureToggle.name)
  }), {});
