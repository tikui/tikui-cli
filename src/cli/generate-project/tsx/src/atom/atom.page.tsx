import { AtomQuote } from 'tikuidoc-tikui/tsx';
import LayoutDocumentation from '../layout-documentation';

export default () => (
  <LayoutDocumentation title="Tikui - Atoms" active="atom">
    <div class="tikui-vertical-spacing -s32">
      <div class="tikui-vertical-spacing--line">
        <h1 class="tikui-title-main" id="atoms">
          Atoms
        </h1>
      </div>
      <div class="tikui-vertical-spacing--line">
        <AtomQuote />
      </div>
      <div class="tikui-vertical-spacing--line">{/* Atoms ComponentDoc */}</div>
    </div>
  </LayoutDocumentation>
);
