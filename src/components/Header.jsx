import HEADERS from './generated/headers';
import Menu from './Menu';

// Divi Theme Builder header. Most pages use template 307; the Albuquerque location
// page uses its own template (4895) with a single phone button.
export default function Header({ path, pageId, headerTb = '307' }) {
  const Markup = HEADERS[headerTb] || HEADERS['307'];
  return <Markup slots={{ menu_main_menu: <Menu id="menu-main-menu" currentPath={path} currentPageId={pageId} /> }} />;
}
