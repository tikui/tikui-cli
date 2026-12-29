import LayoutDocumentation from './layout-documentation';

const HTML_USE = `<meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />

<link rel="stylesheet" href="{DOMAIN}/tikui.css" />`;

const PUG_USE = `meta(name='viewport' content='width=device-width, initial-scale=1, shrink-to-fit=no')

link(rel='stylesheet' href='{DOMAIN}/tikui.css')`;

export default () => (
  <LayoutDocumentation title="Tikui">
    <div class="tikui-vertical-spacing -s32">
      <div class="tikui-vertical-spacing--line">
        <h1 class="tikui-title-main">Tikui pattern library</h1>
      </div>
      <div class="tikui-vertical-spacing--line">
        <div class="tikui-vertical-spacing -s24">
          <div class="tikui-vertical-spacing--line">
            <h2 class="tikui-title-section">Use</h2>
          </div>
          <div class="tikui-vertical-spacing--line">
            <p class="tikui-paragraph">
              Import style using <strong>&lt;link&gt;</strong> tag and replace{' '}
              <strong>{'{DOMAIN}'}</strong> with the current domain:
            </p>
          </div>
          <div class="tikui-vertical-spacing--line">
            <p class="tikui-paragraph">
              <em>HTML</em>
            </p>
          </div>
          <div class="tikui-vertical-spacing--line">
            <pre>
              <code class="language-html">{HTML_USE}</code>
            </pre>
          </div>
          <div class="tikui-vertical-spacing--line">
            <p class="tikui-paragraph">
              <em>Pug</em>
            </p>
          </div>
          <div class="tikui-vertical-spacing--line">
            <pre>
              <code class="language-pug">{PUG_USE}</code>
            </pre>
          </div>
          <div class="tikui-vertical-spacing--line">
            <h2 class="tikui-title-section">Documentation</h2>
          </div>
          <div class="tikui-vertical-spacing--line">
            <p class="tikui-paragraph">
              The Style have an{' '}
              <a class="tikui-link" href="http://atomicdesign.bradfrost.com" target="_blank">
                Atomic Design
              </a>{' '}
              structure.
            </p>
          </div>
          <div class="tikui-vertical-spacing--line">
            <ul class="tikui-list">
              <li>
                <a class="tikui-link" href="[[TIKUI_BASEPATH]]atom/atom.html">
                  Atoms
                </a>
              </li>
              <li>
                <a class="tikui-link" href="[[TIKUI_BASEPATH]]molecule/molecule.html">
                  Molecules
                </a>
              </li>
              <li>
                <a class="tikui-link" href="[[TIKUI_BASEPATH]]organism/organism.html">
                  Organisms
                </a>
              </li>
              <li>
                <a class="tikui-link" href="[[TIKUI_BASEPATH]]template/template.html">
                  Templates
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </LayoutDocumentation>
);
