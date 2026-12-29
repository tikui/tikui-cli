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

> `tikui create` only creates Pug components for now. The README.md file of a TSX project explains how to write a component in TSX.

Then you can follow the README.md file in the generated folder to create your own components.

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
