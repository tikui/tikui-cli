import * as fs from 'node:fs';
import * as path from 'node:path';
import { outputJsonSync, readJsonSync } from 'fs-extra/esm';
import { format } from 'prettier';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createComponent } from '../../src/cli/create-component.js';
import { fakeDir, fakeSrcDir, removeFakeDir, resetFakeDir } from './fake-dir.fixture.js';

const FEATURE = 'create-component';

const FAKE_DIR = fakeDir(FEATURE);
const FAKE_SRC_DIR = fakeSrcDir(FEATURE);

const pathTo =
  (folderPath: string) =>
  (...segments: string[]): string =>
    path.resolve(FAKE_DIR, `${folderPath}`, ...segments);

const expectAssetCreatedFor = (folderPath: string, componentName: string) => {
  const pathFolderTo = pathTo(folderPath);
  const pathStatSyncTo = (...segments: string[]) => fs.statSync(pathFolderTo(...segments));
  const expectFile = (filename: string) => expect(pathStatSyncTo(filename).isFile()).toBe(true);

  expect(pathStatSyncTo().isDirectory()).toBe(true);
  expectFile(`${componentName}.md`);
  expectFile(`${componentName}.render.pug`);
  expectFile(`${componentName}.mixin.pug`);
  expectFile(`${componentName}.code.pug`);
  expectFile(`_${componentName}.scss`);
};

const componentFiles = (name = 'component') => ({
  documentation: fs
    .readFileSync(path.resolve(FAKE_SRC_DIR, `${name}/${name}.md`), 'utf8')
    .toString(),
  mixin: fs
    .readFileSync(path.resolve(FAKE_SRC_DIR, `${name}/${name}.mixin.pug`), 'utf8')
    .toString(),
  render: fs
    .readFileSync(path.resolve(FAKE_SRC_DIR, `${name}/${name}.render.pug`), 'utf8')
    .toString(),
  style: fs.readFileSync(path.resolve(FAKE_SRC_DIR, `${name}/_${name}.scss`), 'utf8').toString(),
});

const componentWithSeparatedNameFiles = () => ({
  documentation: fs
    .readFileSync(
      path.resolve(FAKE_SRC_DIR, 'component-with-separated-name/component-with-separated-name.md'),
      'utf8',
    )
    .toString(),
  mixin: fs
    .readFileSync(
      path.resolve(
        FAKE_SRC_DIR,
        'component-with-separated-name/component-with-separated-name.mixin.pug',
      ),
      'utf8',
    )
    .toString(),
  render: fs
    .readFileSync(
      path.resolve(
        FAKE_SRC_DIR,
        'component-with-separated-name/component-with-separated-name.render.pug',
      ),
      'utf8',
    )
    .toString(),
  style: fs
    .readFileSync(
      path.resolve(
        FAKE_SRC_DIR,
        'component-with-separated-name/_component-with-separated-name.scss',
      ),
      'utf8',
    )
    .toString(),
});

const createdFiles = (folder: string): Record<string, string> =>
  Object.fromEntries(
    fs
      .readdirSync(pathTo(folder)())
      .map((filename) => [filename, fs.readFileSync(pathTo(folder)(filename), 'utf8')]),
  );

describe('CLI tests', () => {
  beforeEach(() => resetFakeDir(FEATURE));

  afterAll(() => removeFakeDir(FEATURE));

  it('Should create directory component under src and its files', () => {
    // When
    createComponent(FAKE_SRC_DIR, 'component');

    // Then
    expectAssetCreatedFor('src/component', 'component');
  });

  it('Should create directory component/sub-component under src and its files', () => {
    // When
    createComponent(path.resolve(FAKE_SRC_DIR, 'component'), 'sub-component');

    // Then
    expectAssetCreatedFor('src/component/sub-component', 'sub-component');
  });

  it('Should have component content', () => {
    // When
    createComponent(FAKE_SRC_DIR, 'component');

    // Then
    const { documentation, mixin, render, style } = componentFiles();
    expect(documentation).toBe('## Component\n');
    expect(mixin).toBe('mixin component\n  .component component\n');
    expect(render).toBe('extends /layout\n\nblock body\n  include component.code.pug\n');
    expect(style).toBe('.component {\n  // component code\n}\n');
  });

  it('Should have component content for one letter component', () => {
    // When
    createComponent(FAKE_SRC_DIR, 'c');

    // Then
    const { documentation, mixin, render, style } = componentFiles('c');
    expect(documentation).toBe('## C\n');
    expect(mixin).toBe('mixin c\n  .c c\n');
    expect(render).toBe('extends /layout\n\nblock body\n  include c.code.pug\n');
    expect(style).toBe('.c {\n  // c code\n}\n');
  });

  it('Should have expected content for dash separated component name', () => {
    // When
    createComponent(FAKE_SRC_DIR, 'component-with-separated-name');

    // Then
    const { documentation, mixin, render, style } = componentWithSeparatedNameFiles();
    expect(documentation).toBe('## Component with separated name\n');
    expect(mixin).toBe(
      'mixin component-with-separated-name\n  .component-with-separated-name component-with-separated-name\n',
    );
    expect(render).toBe(
      'extends /layout\n\nblock body\n  include component-with-separated-name.code.pug\n',
    );
    expect(style).toBe(
      '.component-with-separated-name {\n  // component-with-separated-name code\n}\n',
    );
  });

  it('Should style manage prefix component class', () => {
    // When
    createComponent(FAKE_SRC_DIR, 'component', 'prefix');

    // Then
    const { documentation, mixin, render, style } = componentFiles();
    expect(documentation).toBe('## Component\n');
    expect(mixin).toBe('mixin prefix-component\n  .prefix-component component\n');
    expect(render).toBe('extends /layout\n\nblock body\n  include component.code.pug\n');
    expect(style).toBe('.prefix-component {\n  // component code\n}\n');
  });

  it('Should create when component name has lower alphabetic separated by optional dash characters', () => {
    expect(() => createComponent(FAKE_SRC_DIR, 'UPPERCASE')).toThrow(
      'The component should have alphabetic characters separated by dashes: "U" at position 1 is not allowed',
    );
    expect(() => createComponent(FAKE_SRC_DIR, '-begin')).toThrow(
      'The component should have alphabetic characters separated by dashes: "-" at position 1 is not allowed',
    );
    expect(() => createComponent(FAKE_SRC_DIR, 'end-')).toThrow(
      'The component should have alphabetic characters separated by dashes: "-" at position 4 is not allowed',
    );
    expect(() => createComponent(FAKE_SRC_DIR, '')).toThrow('Component name should not be empty');
    expect(() => createComponent(FAKE_SRC_DIR, 'a-long-component')).not.toThrow();
  });

  it('Should create when prefix has lower alphabetic separated by optional dash characters', () => {
    expect(() => createComponent(FAKE_SRC_DIR, 'component', 'UPPERCASE')).toThrow(
      'The prefix should have alphabetic characters separated by dashes: "U" at position 1 is not allowed',
    );
    expect(() => createComponent(FAKE_SRC_DIR, 'component', '-begin')).toThrow(
      'The prefix should have alphabetic characters separated by dashes: "-" at position 1 is not allowed',
    );
    expect(() => createComponent(FAKE_SRC_DIR, 'component', 'end-')).toThrow(
      'The prefix should have alphabetic characters separated by dashes: "-" at position 4 is not allowed',
    );
    expect(() => createComponent(FAKE_SRC_DIR, 'a-long-component')).not.toThrow();
  });

  it('Should only create the Pug files by default', () => {
    // When
    createComponent(FAKE_SRC_DIR, 'component', 'prefix');

    // Then
    expect(createdFiles('src/component')).toStrictEqual({
      '_component.scss': '.prefix-component {\n  // component code\n}\n',
      'component.code.pug': 'include component.mixin.pug\n\n+prefix-component\n',
      'component.md': '## Component\n',
      'component.mixin.pug': 'mixin prefix-component\n  .prefix-component component\n',
      'component.render.pug': 'extends /layout\n\nblock body\n  include component.code.pug\n',
    });
  });

  describe('TSX', () => {
    const createTsxComponent = (destination: string, component: string, prefix?: string) =>
      createComponent(path.resolve(FAKE_DIR, destination), component, prefix, { tsx: true });

    const writeConfig = (folder: string, config: object) =>
      outputJsonSync(path.resolve(FAKE_DIR, folder, 'tikuiconfig.json'), config);

    const layoutImportOf = (folder: string, component: string) =>
      createdFiles(folder)[`${component}.render.tsx`]?.split('\n')[0];

    it('Should only create the TSX files', () => {
      // Given
      writeConfig('.', { documentation: 'tikui' });

      // When
      createTsxComponent('src/atom', 'button');

      // Then
      expect(createdFiles('src/atom/button')).toStrictEqual({
        '_button.scss': '.button {\n  // button code\n}\n',
        'button.code.tsx': `import { Button } from './button';

export default () => <Button />;
`,
        'button.md': '## Button\n',
        'button.render.tsx': `import Layout from '../../layout';
import ButtonCode from './button.code';

export default () => (
  <Layout>
    <ButtonCode />
  </Layout>
);
`,
        'button.tsx': 'export const Button = () => <div class="button">button</div>;\n',
      });
    });

    it('Should only use the prefix in the class', () => {
      // When
      createTsxComponent('src', 'text-field', 'prefix');

      // Then
      const files = createdFiles('src/text-field');
      expect(files['text-field.tsx']).toBe(
        'export const TextField = () => <div class="prefix-text-field">text-field</div>;\n',
      );
      expect(files['text-field.code.tsx']).toBe(
        "import { TextField } from './text-field';\n\nexport default () => <TextField />;\n",
      );
      expect(files['_text-field.scss']).toBe('.prefix-text-field {\n  // text-field code\n}\n');
    });

    it.each([
      ['src', '../layout'],
      ['src/atom', '../../layout'],
      ['src/molecule/form', '../../../layout'],
      ['components', '../../src/layout'],
    ])('Should import the layout of the project from a component in %s', (destination, layout) => {
      // Given
      writeConfig('.', {});

      // When
      createTsxComponent(destination, 'button');

      // Then
      expect(layoutImportOf(`${destination}/button`, 'button')).toBe(
        `import Layout from '${layout}';`,
      );
    });

    it('Should import the layout from the source folder of the closest configuration', () => {
      // Given
      writeConfig('.', {});
      writeConfig('src/library', { src: 'sources' });

      // When
      createTsxComponent('src/library/sources/atom', 'button');

      // Then
      expect(layoutImportOf('src/library/sources/atom/button', 'button')).toBe(
        "import Layout from '../../layout';",
      );
    });

    it('Should use the destination as the source folder outside of a project', () => {
      // When
      createTsxComponent('src/atom', 'button');

      // Then
      expect(layoutImportOf('src/atom/button', 'button')).toBe("import Layout from '../layout';");
    });

    it.each([1, 15, 16, 17, 18, 19, 25, 26, 27, 28, 29, 30, 45, 60])(
      'Should be formatted for a component name of %i characters',
      async (length) => {
        // Given
        const component = 'c'.repeat(length);
        const prettierConfig = readJsonSync(
          path.resolve(import.meta.dirname, '../../src/cli/generate-project/tsx/.prettierrc'),
        );

        // When
        createTsxComponent('src', component, 'prefix');

        // Then
        const contents = Object.entries(createdFiles(`src/${component}`)).filter(([filename]) =>
          filename.endsWith('.tsx'),
        );
        for (const [filepath, content] of contents) {
          expect(await format(content, { ...prettierConfig, filepath })).toBe(content);
        }
      },
    );

    it('Should not create anything when the component or the prefix is not valid', () => {
      expect(() => createTsxComponent('src', 'UPPERCASE')).toThrow(
        'The component should have alphabetic characters separated by dashes: "U" at position 1 is not allowed',
      );
      expect(() => createTsxComponent('src', '')).toThrow('Component name should not be empty');
      expect(() => createTsxComponent('src', 'component', 'end-')).toThrow(
        'The prefix should have alphabetic characters separated by dashes: "-" at position 4 is not allowed',
      );
      expect(fs.readdirSync(FAKE_SRC_DIR)).toStrictEqual([]);
    });
  });
});
