import * as fs from 'node:fs';
import * as path from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { fakeDir, removeFakeDir, resetFakeDir } from './fake-dir.fixture.js';
import { generateProject } from '../../src/cli/generate-project.js';
import { ExpectSame, expectSameBinaryFile, expectSameTextFile } from './file.fixture.js';

const FEATURE = 'generate-project';

const FAKE_DIR = fakeDir(FEATURE);

const pathTo =
  (folderPath: string) =>
  (...segments: string[]): string =>
    path.resolve(FAKE_DIR, `${folderPath}`, ...segments);

const GENERATE_PROJECT_PATH = path.resolve(import.meta.dirname, '../../src/cli/generate-project');

const PRETTIER_BIN = path.resolve(
  import.meta.dirname,
  '../../node_modules/prettier/bin/prettier.cjs',
);

const PRETTIER_TIMEOUT = 60_000;

const pathFromCategory =
  (category: string) =>
  (filename: string): string =>
    path.resolve(GENERATE_PROJECT_PATH, category, filename);

const pathFromTemplated = pathFromCategory('templated');

const expectAssetCreatedFor = (name: string) => {
  const pathFolderTo = pathTo(name);

  const expectFileForCategory =
    (expectSame: ExpectSame) => (category: string) => (filePath: string) =>
      expectSame(pathFolderTo(filePath), pathFromCategory(category)(filePath));

  const expectSameTextFileForCategory = expectFileForCategory(expectSameTextFile);
  const expectSameBinaryFileForCategory = expectFileForCategory(expectSameBinaryFile);

  const expectPackageJson = (): void => {
    const filename = 'package.json';
    const original = JSON.parse(fs.readFileSync(pathFromTemplated(filename)).toString());
    const packageJson = fs.readFileSync(pathFolderTo(filename)).toString();
    const json = JSON.parse(packageJson);

    expect(packageJson).toMatch(/\n$/);
    expect(json.dependencies).toEqual(original.dependencies);
    expect(json.scripts).toEqual(original.scripts);
    expect(json.devDependencies).toEqual(original.devDependencies);
    expect(json.name).toBe(name);
  };

  ['src/favicon.ico'].forEach(expectSameBinaryFileForCategory('common'));
  [
    '.editorconfig',
    '.stylelintrc.json',
    'logo.svg',
    'README.md',
    'tikuiconfig.json',
    'src/tikui.scss',
    'src/layout.pug',
  ].forEach(expectSameTextFileForCategory('common'));
  [
    'src/index.pug',
    'src/layout-documentation.pug',
    'src/atom/atom.pug',
    'src/molecule/molecule.pug',
    'src/template/template.pug',
  ].forEach(expectSameTextFileForCategory('atomic'));

  expectPackageJson();
  expectSameTextFile(pathFolderTo('.gitignore'), pathFromTemplated('gitignore'));
};

const ENV_WITHOUT_PUG_PLUGIN_DEBUG_LOGS = { ...process.env, NODE_ENV: 'production' };

const runFormatCi = (projectPath: string) =>
  spawnSync(process.execPath, [PRETTIER_BIN, '.', '--check'], {
    cwd: projectPath,
    encoding: 'utf8',
    env: ENV_WITHOUT_PUG_PLUGIN_DEBUG_LOGS,
  });

const expectWellFormatted = (name: string): void => {
  const { status, stdout, stderr } = runFormatCi(pathTo(name)());

  expect(status, `${stdout}${stderr}`).toBe(0);
};

describe('CLI tests', () => {
  beforeEach(() => resetFakeDir(FEATURE));

  afterAll(() => removeFakeDir(FEATURE));

  it.each(['project', 'my-awesome_project2'])(
    'Should create project under project name directory and its files for %s',
    (name) => {
      generateProject(FAKE_DIR, name);

      expectAssetCreatedFor(name);
    },
  );

  it.each([
    { name: ' project  ', normalized: 'project' },
    { name: '\nother\r\t', normalized: 'other' },
  ])('Should normalize for $normalized', ({ name, normalized }) => {
    generateProject(FAKE_DIR, name);

    expectAssetCreatedFor(normalized);
  });

  it(
    'Should generate files that pass the format check of the generated project',
    () => {
      generateProject(FAKE_DIR, 'project');

      expectWellFormatted('project');
    },
    PRETTIER_TIMEOUT,
  );

  it('Should not have an empty name', () => {
    expect(() => generateProject(FAKE_DIR, ' ')).toThrow('The project name should not be empty');
  });

  it.each(['bad name', 'é', 'BadName'])('Should not generate for bad name %s', (name) =>
    expect(() => generateProject(FAKE_DIR, name)).toThrow(
      `The project name "${name}" is not valid, it should be composed by lowercase alphanumeric, dash or underscore characters`,
    ),
  );
});
