import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pkg = require('../package.json');

const versionSonarProjectProperties = () => {
  const sonarProjectPropertiesFilePath = new URL('../sonar-project.properties', import.meta.url);

  let sonarProjectProperties = fs.readFileSync(sonarProjectPropertiesFilePath, { encoding: 'utf8' });
  sonarProjectProperties = sonarProjectProperties.replace(/sonar\.projectVersion=.*/, `sonar.projectVersion=${pkg.version}`);

  fs.writeFileSync(sonarProjectPropertiesFilePath, sonarProjectProperties);
};

versionSonarProjectProperties();
