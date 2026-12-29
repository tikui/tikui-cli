import type { ComponentChildren } from 'preact';

interface LayoutProps {
  title?: string;
  children: ComponentChildren;
}

export default ({ title = 'Tikui', children }: LayoutProps) => (
  <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
      <title>{title}</title>
      <link href="[[TIKUI_BASEPATH]]tikui.css" rel="stylesheet" />
    </head>
    <body>{children}</body>
  </html>
);
