import * as path from 'node:path';
import * as fs from 'node:fs';
import { ensureFileSync } from 'fs-extra/esm';
import { layoutImport } from './layout-import.js';

const GENERATED_PRINT_WIDTH = 100;

const createFile = (folderPath: string, filename: string): void =>
  ensureFileSync(path.resolve(folderPath, filename));

const dashPrefix = (prefix?: string) => (prefix === undefined ? '' : `${prefix}-`);

const createDocumentation = (componentDirectory: string, component: string): void => {
  const content = `## ${createDocumentationTitle(component)}\n`;
  const file = `${component}.md`;
  createFile(componentDirectory, file);
  fs.writeFileSync(path.resolve(componentDirectory, file), content);
};

const createDocumentationTitle = (component: string): string => {
  const componentNameWithoutDash = component.split('-').join(' ');
  return capitalize(componentNameWithoutDash);
};

const capitalize = (sentence: string): string =>
  sentence.length > 1
    ? sentence.charAt(0).toUpperCase() + sentence.slice(1)
    : sentence.toUpperCase();

const createMixin = (componentDirectory: string, component: string, prefix?: string): void => {
  const content = `mixin ${dashPrefix(prefix)}${component}\n  .${dashPrefix(prefix)}${component} ${component}\n`;
  const file = `${component}.mixin.pug`;
  createFile(componentDirectory, file);
  fs.writeFileSync(path.resolve(componentDirectory, file), content);
};

const createCode = (componentDirectory: string, component: string, prefix?: string): void => {
  const content = `include ${component}.mixin.pug\n\n+${dashPrefix(prefix)}${component}\n`;
  const file = `${component}.code.pug`;
  createFile(componentDirectory, file);
  fs.writeFileSync(path.resolve(componentDirectory, file), content);
};

const createRender = (componentDirectory: string, component: string): void => {
  const content = `extends /layout\n\nblock body\n  include ${component}.code.pug\n`;
  const file = `${component}.render.pug`;
  createFile(componentDirectory, file);
  fs.writeFileSync(path.resolve(componentDirectory, file), content);
};

const createStyle = (componentDirectory: string, component: string, prefix?: string): void => {
  const content = `.${dashPrefix(prefix)}${component} {\n  // ${component} code\n}\n`;
  const file = `_${component}.scss`;
  createFile(componentDirectory, file);
  fs.writeFileSync(path.resolve(componentDirectory, file), content);
};

const createFileWithContent = (
  componentDirectory: string,
  filename: string,
  content: string,
): void => {
  createFile(componentDirectory, filename);
  fs.writeFileSync(path.resolve(componentDirectory, filename), content);
};

const pascalCase = (component: string): string => component.split('-').map(capitalize).join('');

const fitsPrintWidth = (code: string): boolean =>
  code.split('\n').every((line) => line.length <= GENERATED_PRINT_WIDTH);

const tsxComponentContent = (component: string, prefix?: string): string => {
  const declaration = `export const ${pascalCase(component)} = () =>`;
  const openingTag = `<div class="${dashPrefix(prefix)}${component}">`;
  const element = `${openingTag}${component}</div>`;

  const onOneLine = `${declaration} ${element};\n`;
  const withElementOnItsLine = `${declaration} (\n  ${element}\n);\n`;
  const withTextOnItsLine = `${declaration} (\n  ${openingTag}\n    ${component}\n  </div>\n);\n`;

  return [onOneLine, withElementOnItsLine].find(fitsPrintWidth) ?? withTextOnItsLine;
};

const createTsxComponent = (
  componentDirectory: string,
  component: string,
  prefix?: string,
): void => {
  const content = tsxComponentContent(component, prefix);
  createFileWithContent(componentDirectory, `${component}.tsx`, content);
};

const createTsxCode = (componentDirectory: string, component: string): void => {
  const name = pascalCase(component);
  const content = `import { ${name} } from './${component}';\n\nexport default () => <${name} />;\n`;
  createFileWithContent(componentDirectory, `${component}.code.tsx`, content);
};

const createTsxRender = (componentDirectory: string, component: string, layout: string): void => {
  const code = `${pascalCase(component)}Code`;
  const content = `import Layout from '${layout}';
import ${code} from './${component}.code';

export default () => (
  <Layout>
    <${code} />
  </Layout>
);
`;
  createFileWithContent(componentDirectory, `${component}.render.tsx`, content);
};

const throwNameError =
  (type: string) =>
  (character: string, position: number): void => {
    throw new Error(
      `The ${type} should have alphabetic characters separated by dashes: "${character}" at position ${position} is not allowed`,
    );
  };

const assertForNameCharacter = (type: string) => (character: string, position: number) => {
  if (character.match(/[a-z-]/) === null) {
    throwNameError(type)(character, position);
  }
};

const assertForName = (type: string) => (name: string) => {
  const lastPosition = name.length;
  const throwNamedError = throwNameError(type);
  const assertForNamedCharacter = assertForNameCharacter(type);

  name.split('').forEach((character, index) => {
    const position = index + 1;
    assertForNamedCharacter(character, position);
  });

  if (name.charAt(0) === '-') {
    throwNamedError(name.charAt(0), 1);
  }

  if (name.charAt(lastPosition - 1) === '-') {
    throwNamedError(name.charAt(lastPosition - 1), lastPosition);
  }
};

const assertForPrefix = (prefix?: string) => {
  if (prefix === undefined) {
    return;
  }
  assertForName('prefix')(prefix);
};

const assertForComponentName = (componentName: string) => {
  assertForName('component')(componentName);

  if (componentName === '') {
    throw new Error('Component name should not be empty');
  }
};

const createPugTemplates = (
  componentDirectory: string,
  component: string,
  prefix?: string,
): void => {
  createMixin(componentDirectory, component, prefix);
  createCode(componentDirectory, component, prefix);
  createRender(componentDirectory, component);
};

const createTsxTemplates = (basePath: string, component: string, prefix?: string): void => {
  const layout = layoutImport(basePath, component);
  const componentDirectory = path.resolve(basePath, component);
  createTsxComponent(componentDirectory, component, prefix);
  createTsxCode(componentDirectory, component);
  createTsxRender(componentDirectory, component, layout);
};

interface CreateComponentOptions {
  tsx?: boolean;
}

export const createComponent = (
  basePath: string,
  component: string,
  prefix?: string,
  { tsx = false }: CreateComponentOptions = {},
): void => {
  assertForComponentName(component);
  assertForPrefix(prefix);

  const componentDirectory = path.resolve(basePath, component);
  if (tsx) {
    createTsxTemplates(basePath, component, prefix);
  } else {
    createPugTemplates(componentDirectory, component, prefix);
  }
  createDocumentation(componentDirectory, component);
  createStyle(componentDirectory, component, prefix);
};
