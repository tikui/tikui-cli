import type { ComponentChildren } from 'preact';
import { LayoutAtomic, Navbar, NavbarItem } from 'tikuidoc-tikui/tsx';

type Section = 'atom' | 'molecule' | 'organism' | 'template';

interface NavigationProps {
  active?: Section;
}

interface LayoutDocumentationProps extends NavigationProps {
  title: string;
  children: ComponentChildren;
}

const Navigation = ({ active }: NavigationProps) => (
  <Navbar url="[[TIKUI_BASEPATH]]index.html" title="Tikui">
    <NavbarItem url="[[TIKUI_BASEPATH]]atom/atom.html" name="Atoms" selected={active === 'atom'} />
    <NavbarItem
      url="[[TIKUI_BASEPATH]]molecule/molecule.html"
      name="Molecules"
      selected={active === 'molecule'}
    />
    <NavbarItem
      url="[[TIKUI_BASEPATH]]organism/organism.html"
      name="Organisms"
      selected={active === 'organism'}
    />
    <NavbarItem
      url="[[TIKUI_BASEPATH]]template/template.html"
      name="Templates"
      selected={active === 'template'}
    />
  </Navbar>
);

export default ({ title, active, children }: LayoutDocumentationProps) => (
  <LayoutAtomic title={title} header={<Navigation active={active} />}>
    {children}
  </LayoutAtomic>
);
