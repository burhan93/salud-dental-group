// WordPress "Page not found" template (Divi index layout, "No Results Found").
import { getSpecial } from '../../src/lib/pages';
import PageContent from '../../src/components/PageContent';

export default function NotFound() {
  return <PageContent html={getSpecial('404').html} />;
}
