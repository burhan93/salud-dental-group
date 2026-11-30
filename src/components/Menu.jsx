// WordPress nav menu rendered from src/data/menus.json (extracted from the original site).
// Active-state classes reproduce wp_nav_menu(): current item, its parents and ancestors.
import menus from '../data/menus.json';

const pageIdOf = (item) => {
  const m = item.classes.join(' ').match(/et_pb_menu_page_id-(\d+|home)/);
  return m ? m[1] : null;
};
const isPageObject = (item) => item.classes.includes('menu-item-object-page');

// Returns the chain of items from the root to the current item, or null.
function findTrail(items, currentPath, trail = []) {
  for (const item of items) {
    const here = [...trail, item];
    if (isPageObject(item) && item.href === currentPath) return here;
    const deeper = findTrail(item.children, currentPath, here);
    if (deeper) return deeper;
  }
  return null;
}

function stateClasses(item, trail, currentPageId) {
  if (!trail) return [];
  const idx = trail.indexOf(item);
  if (idx === -1) return [];
  const extra = [];
  if (idx === trail.length - 1) {
    extra.push('current-menu-item');
    if (isPageObject(item)) extra.push('page_item', `page-item-${currentPageId}`, 'current_page_item');
  } else {
    extra.push('current-menu-ancestor');
    if (idx === trail.length - 2) extra.push('current-menu-parent');
    if (isPageObject(item)) {
      if (idx === trail.length - 2) extra.push('current_page_parent');
      extra.push('current_page_ancestor');
    }
  }
  return extra;
}

function orderClasses(base, extra) {
  // WordPress order: type/object classes, state classes, has-children, menu-item-ID
  const tail = base.filter((c) => c === 'menu-item-has-children' || /^menu-item-\d+$/.test(c));
  const head = base.filter((c) => !tail.includes(c));
  return [...head, ...extra, ...tail].join(' ');
}

function Items({ items, trail, currentPageId, depth }) {
  const out = [];
  items.forEach((item, i) => {
    const extra = stateClasses(item, trail, currentPageId);
    const current = extra.includes('current-menu-item');
    if (depth > 0) out.push('\n' + '\t'.repeat(depth));
    else if (i > 0) out.push('\n');
    out.push(
      <li key={item.id || item.href + i} id={item.id || undefined} className={orderClasses(item.classes, extra)}>
        <a href={item.href} rel={item.rel || undefined} aria-current={current ? 'page' : undefined}>{item.label}</a>
        {item.children.length ? (
          <>
            {'\n' + '\t'.repeat(depth)}
            <ul className="sub-menu">
              <Items items={item.children} trail={trail} currentPageId={currentPageId} depth={depth + 1} />
              {'\n' + '\t'.repeat(depth)}
            </ul>
            {'\n' + '\t'.repeat(depth)}
          </>
        ) : null}
      </li>,
    );
  });
  if (depth === 0) out.push('\n');
  return out;
}

export default function Menu({ id, currentPath, currentPageId }) {
  const items = menus[id];
  const trail = findTrail(items, currentPath);
  return (
    <ul className="et-menu nav" id={id}>
      <Items items={items} trail={trail} currentPageId={currentPageId} depth={0} />
    </ul>
  );
}

export { pageIdOf };
