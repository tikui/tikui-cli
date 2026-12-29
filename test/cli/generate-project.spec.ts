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

interface Engine {
  category: string;
  main: string;
  scripts: Record<string, string>;
  devDependencies: string[];
  files: string[];
}

const PUG_ENGINE: Engine = {
  category: 'pug',
  main: 'src/index.pug',
  scripts: {},
  devDependencies: ['@prettier/plugin-pug'],
  files: [
    '.prettierrc',
    'README.md',
    'src/atom/atom.pug',
    'src/index.pug',
    'src/layout-documentation.pug',
    'src/layout.pug',
    'src/molecule/molecule.pug',
    'src/organism/organism.pug',
    'src/template/template.pug',
  ],
};

const TSX_ENGINE: Engine = {
  category: 'tsx',
  main: 'src/index.page.tsx',
  scripts: { typecheck: 'tsc' },
  devDependencies: ['esbuild', 'preact', 'preact-render-to-string', 'typescript'],
  files: [
    '.prettierrc',
    'README.md',
    'src/atom/atom.page.tsx',
    'src/index.page.tsx',
    'src/layout-documentation.tsx',
    'src/layout.tsx',
    'src/molecule/molecule.page.tsx',
    'src/organism/organism.page.tsx',
    'src/template/template.page.tsx',
    'tsconfig.json',
  ],
};

const COMMON_BINARY_FILES = ['src/favicon.ico'];

const COMMON_TEXT_FILES = [
  '.editorconfig',
  '.stylelintrc.json',
  'logo.svg',
  'src/tikui.scss',
  'tikuiconfig.json',
];

const TEMPLATED_FILES = ['.gitignore', 'package.json'];

const readJson = (filePath: string) => JSON.parse(fs.readFileSync(filePath).toString());

const generatedFiles = (projectPath: string): string[] =>
  fs
    .readdirSync(projectPath, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(projectPath, path.join(entry.parentPath, entry.name)))
    .map((filePath) => filePath.split(path.sep).join('/'))
    .sort();

const expectAssetCreatedFor = (name: string, { category, files }: Engine) => {
  const pathFolderTo = pathTo(name);

  const expectFileForCategory =
    (expectSame: ExpectSame) => (category: string) => (filePath: string) =>
      expectSame(pathFolderTo(filePath), pathFromCategory(category)(filePath));

  const expectSameTextFileForCategory = expectFileForCategory(expectSameTextFile);
  const expectSameBinaryFileForCategory = expectFileForCategory(expectSameBinaryFile);

  COMMON_BINARY_FILES.forEach(expectSameBinaryFileForCategory('common'));
  COMMON_TEXT_FILES.forEach(expectSameTextFileForCategory('common'));
  files.forEach(expectSameTextFileForCategory(category));
  expectSameTextFile(pathFolderTo('.gitignore'), pathFromTemplated('gitignore'));

  expect(generatedFiles(pathFolderTo())).toEqual(
    [...COMMON_BINARY_FILES, ...COMMON_TEXT_FILES, ...TEMPLATED_FILES, ...files].sort(),
  );
};

const expectPackageJson = (name: string, { category, main, scripts, devDependencies }: Engine) => {
  const common = readJson(pathFromTemplated('package.json'));
  const specific = readJson(pathFromTemplated(`${category}/package.json`));
  const packageJson = fs.readFileSync(pathTo(name)('package.json')).toString();
  const json = JSON.parse(packageJson);
  const dependencyNames = Object.keys(json.devDependencies);

  expect(packageJson).toMatch(/\n$/);
  expect(json).toEqual({
    ...common,
    name,
    main,
    scripts: { ...common.scripts, ...scripts },
    devDependencies: { ...common.devDependencies, ...specific.devDependencies },
  });
  expect(Object.keys(json)).toEqual(Object.keys(common));
  expect(Object.keys(specific.devDependencies)).toEqual(devDependencies);
  expect(dependencyNames).toEqual([...dependencyNames].sort());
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

      expectAssetCreatedFor(name, PUG_ENGINE);
      expectPackageJson(name, PUG_ENGINE);
    },
  );

  it('Should create a project written in TSX', () => {
    generateProject(FAKE_DIR, 'project', { tsx: true });

    expectAssetCreatedFor('project', TSX_ENGINE);
    expectPackageJson('project', TSX_ENGINE);
  });

  it.each([
    { name: ' project  ', normalized: 'project' },
    { name: '\nother\r\t', normalized: 'other' },
  ])('Should normalize for $normalized', ({ name, normalized }) => {
    generateProject(FAKE_DIR, name);

    expectAssetCreatedFor(normalized, PUG_ENGINE);
    expectPackageJson(normalized, PUG_ENGINE);
  });

  it.each([
    { engine: 'Pug', tsx: false },
    { engine: 'TSX', tsx: true },
  ])(
    'Should generate $engine files that pass the format check of the generated project',
    ({ tsx }) => {
      generateProject(FAKE_DIR, 'project', { tsx });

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
