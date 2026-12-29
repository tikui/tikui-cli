import { TemplateQuote } from 'tikuidoc-tikui/tsx';
import LayoutDocumentation from '../layout-documentation';

export default () => (
  <LayoutDocumentation title="Tikui - Templates" active="template">
    <div class="tikui-vertical-spacing -s32">
      <div class="tikui-vertical-spacing--line">
        <h1 class="tikui-title-main" id="templates">
          Templates
        </h1>
      </div>
      <div class="tikui-vertical-spacing--line">
        <TemplateQuote />
      </div>
      <div class="tikui-vertical-spacing--line">{/* Templates ComponentDoc */}</div>
    </div>
  </LayoutDocumentation>
);
