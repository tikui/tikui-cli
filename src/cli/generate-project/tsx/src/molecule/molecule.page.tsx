import { MoleculeQuote } from 'tikuidoc-tikui/tsx';
import LayoutDocumentation from '../layout-documentation';

export default () => (
  <LayoutDocumentation title="Tikui - Molecules" active="molecule">
    <div class="tikui-vertical-spacing -s32">
      <div class="tikui-vertical-spacing--line">
        <h1 class="tikui-title-main" id="molecules">
          Molecules
        </h1>
      </div>
      <div class="tikui-vertical-spacing--line">
        <MoleculeQuote />
      </div>
      <div class="tikui-vertical-spacing--line">{/* Molecules ComponentDoc */}</div>
    </div>
  </LayoutDocumentation>
);
