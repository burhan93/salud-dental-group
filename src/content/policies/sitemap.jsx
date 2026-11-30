// HTML sitemap (/sitemap/): every public page, grouped, linked with its page title.
export default function SitemapBody({ pages }) {
  const groups = [
    ['Main pages', pages.filter((p) => !p.path.startsWith('/services/') && !p.path.startsWith('/location/') && !p.policy)],
    ['Locations', pages.filter((p) => p.path.startsWith('/location/'))],
    ['Dental services', pages.filter((p) => p.path.startsWith('/services/'))],
    ['Policies', pages.filter((p) => p.policy)],
  ];
  return (
    <>
      {groups.map(([name, list]) => (
        <section key={name} aria-labelledby={`sitemap-${name.replace(/\W+/g, '-').toLowerCase()}`}>
          <h2 id={`sitemap-${name.replace(/\W+/g, '-').toLowerCase()}`}>{name}</h2>
          <ul>
            {list.map((p) => <li key={p.path}><a href={p.path}>{p.label}</a></li>)}
          </ul>
        </section>
      ))}
    </>
  );
}
