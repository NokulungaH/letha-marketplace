import { Empty, LinkButton } from '@/components/ui';
import { usePageTitle } from '@/hooks/usePageTitle';

export function NotFound() {
  usePageTitle('Page not found');
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="sr-only">Page not found</h1>
      <Empty title="There’s nothing at this address" action={<LinkButton to="/shops">Browse shops</LinkButton>}>The link may be old, or the page may have moved.</Empty>
    </div>
  );
}
