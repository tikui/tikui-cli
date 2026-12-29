import * as path from 'node:path';
import * as fs from 'node:fs';
import { copySync } from 'fs-extra/esm';

const copyFromCategory =
  (...categories: string[]) =>
  (basePath: string, name: string): void =>
    categories.forEach((category) =>
      copySync(
        path.resolve(import.meta.dirname, `generate-project/${category}`),
        path.resolve(basePath, name),
      ),
    );

const templateSourcePath = (filePath: string): string =>
  path.resolve(import.meta.dirname, 'generate-project/templated', filePath);

const readTemplatedJson = (filePath: string) =>
  JSON.parse(fs.readFileSync(templateSourcePath(filePath)).toString());

type Dependencies = Record<string, string>;

const sortByName = (dependencies: Dependencies): Dependencies =>
  Object.fromEntries(
    Object.entries(dependencies).sort(([first], [second]) => (first < second ? -1 : 1)),
  );

type TemplateEngine = 'pug' | 'tsx';

const packageJsonFor = (engine: TemplateEngine) => {
  const common = readTemplatedJson('package.json');
  const specific = readTemplatedJson(`${engine}/package.json`);

  return {
    ...common,
    ...specific,
    scripts: { ...common.scripts, ...specific.scripts },
    devDependencies: sortByName({ ...common.devDependencies, ...specific.devDependencies }),
  };
};

const copyPackageJson = (name: string, basePath: string, engine: TemplateEngine) => {
  const packageJson = packageJsonFor(engine);
  const packageJsonWithName = JSON.stringify(
    {
      ...packageJson,
      name,
    },
    null,
    2,
  ).concat('\n');
  fs.writeFileSync(path.resolve(basePath, name, 'package.json'), packageJsonWithName);
};

const copyGitignore = (basePath: string, name: string): void => {
  fs.copyFileSync(templateSourcePath('gitignore'), path.resolve(basePath, name, '.gitignore'));
};

const copyTemplate = (name: string, basePath: string, engine: TemplateEngine): void => {
  copyPackageJson(name, basePath, engine);
  copyGitignore(basePath, name);
};

const assertForName = (name: string) => {
  if (!/^[a-z\d\-_]+$/.test(name)) {
    throw new Error(
      `The project name "${name}" is not valid, it should be composed by lowercase alphanumeric, dash or underscore characters`,
    );
  }
};

const assertNotEmpty = (name: string): void => {
  if (name.length === 0) {
    throw new Error('The project name should not be empty');
  }
};

interface GenerateProjectOptions {
  tsx?: boolean;
}

export const generateProject = (
  basePath: string,
  name: string,
  { tsx = false }: GenerateProjectOptions = {},
): void => {
  const engine: TemplateEngine = tsx ? 'tsx' : 'pug';
  const normalizedName = name.trim();
  assertNotEmpty(normalizedName);
  assertForName(normalizedName);
  copyFromCategory('common', engine)(basePath, normalizedName);
  copyTemplate(normalizedName, basePath, engine);
};
