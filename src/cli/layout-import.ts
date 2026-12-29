import * as fs from 'node:fs';
import * as path from 'node:path';

const CONFIG_FILE = 'tikuiconfig.json';
const DEFAULT_SOURCE_FOLDER = 'src';

const findProject = (folder: string): string | undefined => {
  if (fs.existsSync(path.resolve(folder, CONFIG_FILE))) {
    return folder;
  }
  const parent = path.dirname(folder);
  return parent === folder ? undefined : findProject(parent);
};

const sourceFolderOf = (project: string): string => {
  const { src = DEFAULT_SOURCE_FOLDER } = JSON.parse(
    fs.readFileSync(path.resolve(project, CONFIG_FILE), 'utf8'),
  );
  return path.resolve(project, src);
};

const toPosixPath = (nativePath: string): string => nativePath.split(path.sep).join('/');

export const layoutImport = (destination: string, component: string): string => {
  const project = findProject(path.resolve(destination));
  const sourceFolder = project === undefined ? destination : sourceFolderOf(project);

  return toPosixPath(
    path.relative(path.resolve(destination, component), path.resolve(sourceFolder, 'layout')),
  );
};
