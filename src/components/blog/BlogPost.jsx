// Template for future blog posts: title (H1), published/updated dates (no author
// byline), original article content, doctor profile, blog disclaimer; the site
// footer follows. Schema for posts (BlogPosting, publisher = the practice) is an
// SEO-team item and is not emitted by developers.
import BlogAuthorProfile from './BlogAuthorProfile';
import BlogDisclaimer from './BlogDisclaimer';

const fmt = (d) => new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export default function BlogPost({ title, published, modified, html }) {
  return (
    <article className="sdg-blog-post">
      <h1>{title}</h1>
      <p className="post-meta">
        Published <time dateTime={published}>{fmt(published)}</time>
        {modified && modified.slice(0, 10) !== published.slice(0, 10) ? <> · Updated <time dateTime={modified}>{fmt(modified)}</time></> : null}
      </p>
      <div className="entry-content" dangerouslySetInnerHTML={{ __html: html }} />
      <BlogAuthorProfile />
      <BlogDisclaimer />
    </article>
  );
}
