#!/usr/bin/env node

import { program } from 'commander';
import * as path from 'node:path';
import * as process from 'node:process';
import { createComponent } from '../cli/create-component.js';
import { generateProject } from '../cli/generate-project.js';
import packageJson from './package.json' with { type: 'json' };

try {
  program
    .command('create <component> [destination]')
    .option('-p, --prefix <name>', 'prefix')
    .option('--tsx', 'write the component in TSX')
    .description('create a component.')
    .addHelpText(
      'after',
      '\nExamples:\n $ tikui create -p tikui component src/atom\n $ tikui create component src/atom --tsx',
    )
    .action((component, destination, options) => {
      createComponent(destination, component, options.prefix, { tsx: options.tsx });
      console.log(`Creating component ${component} to ${path.resolve(destination)}`); // eslint-disable-line no-console
    });

  program
    .command('generate <project> [destination]')
    .option('--tsx', 'write the project in TSX')
    .description('generate a Tikui project')
    .addHelpText('after', '\nExamples:\n $ tikui generate tikui\n $ tikui generate tikui --tsx')
    .action((project, destination = '.', options) => {
      generateProject(destination, project, { tsx: options.tsx });
      console.log(`Generating project ${project} to ${path.resolve(destination)}`); // eslint-disable-line no-console
    });

  program.version(packageJson.version, '-v, --version', 'current version');

  program.parse(process.argv);
} catch (e) {
  console.error(e instanceof Error ? e.message : e); // eslint-disable-line no-console
  process.exit(1);
}
