# Tikui CLI

This command line interface will allow you to generate new Tikui components.

## Prerequisites

- [Node.js](https://nodejs.org)

## Install

```shell
npm i -g @tikui/cli
```

## Generate a pattern library

```shell
tikui generate my-pattern-library
```

This will create a new folder `my-pattern-library` with the basic structure of a pattern library.

The pages and components are written in [Pug](https://pugjs.org) by default. To write them in TSX, use the `--tsx` option:

```shell
tikui generate my-pattern-library --tsx
```

TSX is only used as a template language: it is rendered to plain HTML when building, without client-side JavaScript.

Then you can follow the README.md file in the generated folder to create your own components.

## Create a component

From the folder of your pattern library:

```shell
tikui create button src/atom
```

This will create the files of a Pug component in `src/atom/button`. Use the `--tsx` option in a TSX pattern library, as the engine is not detected:

```shell
tikui create button src/atom --tsx
```

The preview of a TSX component imports the `layout.tsx` file of the source folder, found from the closest `tikuiconfig.json`. Without this file, the destination is used as the source folder.

More info can be found in the [Tikui documentation](https://tikui.org/doc.html).

## Install as developer

First of all build the application using:

```
npm run build
```

Then install as global command with:

```
npm install --global
```

## Use

When installed, launch `tikui` command and follow help to use the CLI.
