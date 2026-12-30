import { useSearchParams } from 'react-router-dom';
import { ShopCard } from '@/components/ShopParts';
import { Button, Empty, PageTitle, SelectField, Tabs } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { deliveryQuote, searchMarketplace } from '@/services/marketplace';
import { plural } from '@/utils/format';
import { suburbName } from '@/data/suburbs';

export function Shops() {
  const { db, suburbId } = useMarketplace();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const category = db.categories.find((c) => c.id === params.get('category') && c.active);
  const sort = params.get('sort') === 'name' ? 'name' : 'near';
  usePageTitle(category?.name ?? 'Shops');

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const km = (id: string) => {
    const quote = deliveryQuote(db.businesses.find((b) => b.id === id)!, suburbId, db.settings);
    return quote.ok ? quote.money.distanceKm : Infinity;
  };
  const results = searchMarketplace(db, query, category?.id).sort((a, b) =>
    sort === 'name' || km(a.business.id) === km(b.business.id) ? a.business.name.localeCompare(b.business.name) : km(a.business.id) < km(b.business.id) ? -1 : 1,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <PageTitle title={query ? `Results for “${query}”` : (category?.name ?? 'All shops')} action={
        <SelectField label="Sort by" value={sort} onChange={(e) => update('sort', e.target.value === 'name' ? 'name' : '')}>
          <option value="near">Closest first</option><option value="name">Name, A to Z</option>
        </SelectField>}>
        {plural(results.length, 'shop')}, with delivery shown to {suburbName(suburbId)}.
      </PageTitle>
      <Tabs label="Filter by category" value={category?.id ?? ''} onChange={(id) => update('category', id)}
        options={[{ value: '', label: 'All' }, ...db.categories.filter((c) => c.active).map((c) => ({ value: c.id, label: c.name }))]} />
      {results.length ? (
        <div className="grid gap-x-5 gap-y-8 pt-2 sm:grid-cols-2 lg:grid-cols-3">{results.map((r) => <ShopCard key={r.business.id} business={r.business} matches={r.matches} />)}</div>
      ) : (
        <Empty title="No shops match" action={<Button onClick={() => setParams({})}>Show all shops</Button>}>Try a shorter word, or look in a different category.</Empty>
      )}
    </div>
  );
}
