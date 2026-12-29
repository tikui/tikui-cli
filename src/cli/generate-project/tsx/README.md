# Tikui

![Tikui logo](./logo.svg)

Tikui is a MIT-licensed free software project allowing you to create a web pattern library.

## Prerequisites

- [Node.js](https://nodejs.org) LTS version

## Development

### Install dependencies

After cloning the repository, please go to the root Tikui directory and run this command:

```bash
npm install
```

### Serve

In development, you can run the application locally on [localhost:3000](http://localhost:3000/)

```bash
npm run serve
```

### Clear the cache

`npm run serve` keeps the compiled styles in the `.tikui-cache` directory. If a removed or renamed Sass file is still served, clear the cache:

```bash
npm run clear
```

### Check the types

Tikui does not check the types when it renders the pages, so check them with:

```bash
npm run typecheck
```

### Create a component

First of all, the source folder `src` follows the [Atomic Design](http://atomicdesign.bradfrost.com/table-of-contents/) methodology.

The pages and the components are written in TSX, which is only used as a template language: it is rendered to plain HTML when building, without client-side JavaScript.

Here is an example of how to create a `button` component in the `src/atom/button` folder:

```bash
tikui create -p tikui button src/atom --tsx
```

> You can read the help from `tikui` and each commands using:
>
> - `tikui help` to see the global help
> - `tikui help create` to see a command help, here `create`

It creates these files:

- `button.md`: the description
- `button.tsx`: the component
- `button.code.tsx`: the example shown in the documentation
- `button.render.tsx`: the preview of this example, in the layout of `src/layout.tsx`
- `_button.scss`: the style

Make `button.tsx` a button which receives its content:

```tsx
import type { ComponentChildren } from 'preact';

interface ButtonProps {
  children: ComponentChildren;
}

export const Button = ({ children }: ButtonProps) => (
  <button class="tikui-button">{children}</button>
);
```

Use it in the example, `button.code.tsx`:

```tsx
import { Button } from './button';

export default () => <Button>Button</Button>;
```

And give it a style in `_button.scss`:

```scss
.tikui-button {
  border: 1px solid #47a;
  border-radius: 3px;
  background-color: #47a;
  padding: 5px;
  line-height: 1.5rem;
  color: #fff;
  font-size: 1rem;
}
```

Then import `ComponentDoc` in the `src/atom/atom.page.tsx` file:

```tsx
import { ComponentDoc } from '@tikui/core/tsx';
```

And replace the `Atoms ComponentDoc` comment of this page by:

```tsx
<ComponentDoc src="button/button.md" height={55} />
```

A path starting with `/` is relative to the source directory. Any other path is relative to the file where it is written.

> You can also use `<TemplateDoc src="button/button.md" />` if you don't want to see the component render, it's useful on bigger components like templates.

By default, there is only one style file in the `src` folder: `tikui.scss`.

It's because you're free to create your own structure even if we recommend you to follow the Atomic Design methodology.

So you may need to create the file `src/atom/_atom.scss`:

```scss
@use 'button/button';
```

And then, inside `tikui.scss`:

```scss
@use 'atom/atom';
```

As you can see in the browser, there is a documented blue button with an example of code.

More info can be found in the [TSX pages documentation](https://github.com/tikui/tikui-core#tsx-pages) of **Tikui**.
