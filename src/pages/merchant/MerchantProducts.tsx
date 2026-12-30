import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ProductImageView } from '@/components/ProductArt';
import { Button, Dialog, Empty, PageTitle, Switch } from '@/components/ui';
import { usePageTitle } from '@/hooks/usePageTitle';
import { deleteProduct, saveProduct } from '@/services/marketplace';
import type { Product } from '@/types';
import { formatRand, plural } from '@/utils/format';
import { ProductForm } from './ProductForm';
import { useMyShop } from './useMyShop';

export function MerchantProducts() {
  usePageTitle('Products');
  const { products, run } = useMyShop();
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const sections = [...new Set(products.map((p) => p.section))];
  return (
    <>
      <PageTitle title="Products" action={<Button onClick={() => setEditing('new')}><Plus className="size-5" />Add product</Button>}>{plural(products.length, 'product')}. Changes show to customers straight away.</PageTitle>
      {products.length === 0 && <Empty title="Your shelf is empty" action={<Button onClick={() => setEditing('new')}>Add your first product</Button>} />}
      <div className="space-y-8">
        {sections.map((section) => (
          <section key={section}>
            <h2 className="mb-2 text-xl">{section}</h2>
            <ul className="divide-y divide-line rounded-lg border border-line bg-white">
              {products.filter((p) => p.section === section).map((p) => (
                <li key={p.id} data-testid={`product-${p.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-3">
                  <ProductImageView image={p.image} name={p.name} className="size-14 rounded" />
                  <div className="min-w-0 flex-1 basis-40"><p className="font-semibold">{p.name}</p><p className="font-display font-bold">{formatRand(p.priceCents)}</p></div>
                  <div className="flex items-center gap-1 max-sm:w-full">
                    <span className="mr-2 flex items-center gap-2 text-sm max-sm:mr-auto"><Switch label={`${p.name} in stock`} checked={p.available} onChange={(available) => run((d, u) => { const { id, businessId: _shop, ...rest } = d.products.find((x) => x.id === p.id) ?? p; return saveProduct(d, u, { ...rest, available }, id); }, available ? `${p.name} is back in stock` : `${p.name} is marked sold out`)} /><span className="w-16">{p.available ? 'In stock' : 'Sold out'}</span></span>
                    <button type="button" aria-label={`Edit ${p.name}`} onClick={() => setEditing(p)} className="grid size-11 place-items-center rounded-lg hover:bg-brand-tint"><Pencil className="size-5" /></button>
                    <button type="button" aria-label={`Delete ${p.name}`} onClick={() => setDeleting(p)} className="grid size-11 place-items-center rounded-lg text-danger hover:bg-danger-tint"><Trash2 className="size-5" /></button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {editing && <ProductForm product={editing === 'new' ? undefined : editing} sections={sections} onClose={() => setEditing(null)} />}
      {deleting && (
        <Dialog title={`Delete ${deleting.name}?`} onClose={() => setDeleting(null)}>
          <p className="text-soft">Customers won’t be able to buy it any more. Past orders keep their details. If it’s only out of stock, mark it as sold out instead.</p>
          <div className="mt-5 flex gap-3"><Button variant="danger" onClick={async () => { await run((d, u) => deleteProduct(d, u, deleting.id), 'Product deleted'); setDeleting(null); }}>Delete product</Button><Button variant="secondary" onClick={() => setDeleting(null)}>Keep it</Button></div>
        </Dialog>
      )}
    </>
  );
}
