import kebabCase from 'lodash-es/kebabCase';

export default (section) => {
  return kebabCase(section.nameEN || section.headlineEN);
};
