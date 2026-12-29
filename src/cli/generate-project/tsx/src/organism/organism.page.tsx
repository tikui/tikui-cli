import { OrganismQuote } from 'tikuidoc-tikui/tsx';
import LayoutDocumentation from '../layout-documentation';

export default () => (
  <LayoutDocumentation title="Tikui - Organisms" active="organism">
    <div class="tikui-vertical-spacing -s32">
      <div class="tikui-vertical-spacing--line">
        <h1 class="tikui-title-main" id="organisms">
          Organisms
        </h1>
      </div>
      <div class="tikui-vertical-spacing--line">
        <OrganismQuote />
      </div>
      <div class="tikui-vertical-spacing--line">{/* Organisms ComponentDoc */}</div>
    </div>
  </LayoutDocumentation>
);
