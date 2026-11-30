// Root layout for every migrated WordPress URL. It receives the route params so the
// <head> and <body class> can be reproduced per page exactly as WordPress emitted them.
import { getPageByPath, getSpecial, slugToPath } from '../../src/lib/pages';
import { Head, Body } from '../../src/components/Document';

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 2,
  userScalable: true,
};

export default async function RootLayout({ children, params }) {
  const { slug } = await params;
  const path = slugToPath(slug);
  const page = getPageByPath(path) || getSpecial('404');
  return (
    <html lang="en-US" suppressHydrationWarning>
      <Head page={page} />
      <Body page={page} path={path}>{children}</Body>
    </html>
  );
}
