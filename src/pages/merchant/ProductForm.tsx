import { useState } from 'react';
import { Art, ProductImageView, artNames } from '@/components/ProductArt';
import { Button, Dialog, TextArea, TextField } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { useToast } from '@/context/ToastContext';
import { useForm } from '@/hooks/useForm';
import { saveProduct } from '@/services/marketplace';
import type { Product } from '@/types';
import { errorMessage } from '@/utils/errors';
import { centsToInput, parseRand } from '@/utils/format';
import { photoToDataUrl } from '@/utils/image';
import { price, required, validate } from '@/utils/validation';

export function ProductForm({ product, sections, onClose }: { product?: Product; sections: string[]; onClose(): void }) {
  const { run } = useMarketplace();
  const { notify } = useToast();
  const [image, setImage] = useState(product?.image ?? { art: 'basket', tint: '#e9e2f3' });
  const [available, setAvailable] = useState(product?.available ?? true);
  const form = useForm(
    { name: product?.name ?? '', description: product?.description ?? '', section: product?.section ?? sections[0] ?? '', price: product ? centsToInput(product.priceCents) : '' },
    (v) => validate(v, { name: [required('a product name')], description: [required('a short description')], section: [required('a section, like Drinks')], price: [price] }),
  );
  const submit = form.submit(async (v) => {
    const saved = await run((db, user) => saveProduct(db, user, {
      name: v.name, description: v.description.trim(), section: v.section.trim(), priceCents: parseRand(v.price)!, available, image,
    }, product?.id), product ? 'Product updated' : 'Product added');
    if (saved) onClose();
  });
  const choosePhoto = async (file?: File) => {
    if (!file) return;
    try {
      const photo = await photoToDataUrl(file);
      setImage((i) => ({ ...i, photo }));
    } catch (error) {
      notify(errorMessage(error), 'error');
    }
  };
  return (
    <Dialog title={product ? 'Edit product' : 'Add a product'} onClose={onClose}>
      <form noValidate onSubmit={submit} className="space-y-4">
        <TextField label="Product name" maxLength={60} {...form.field('name')} />
        <TextArea label="Description" maxLength={160} {...form.field('description')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Price (rand)" inputMode="decimal" placeholder="49.90" {...form.field('price')} />
          <TextField label="Section" maxLength={30} list="sections" {...form.field('section')} />
          <datalist id="sections">{sections.map((s) => <option key={s} value={s} />)}</datalist>
        </div>
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">Picture</legend>
          <div className="flex items-start gap-4">
            <ProductImageView image={image} name="Product picture" className="size-24 rounded-lg" />
            <div className="min-w-0 flex-1 space-y-2">
              <label className="block text-sm">Your own photo, kept in this browser
                <input type="file" accept="image/png,image/jpeg,image/webp" className="mt-1 block w-full text-sm file:mr-3 file:min-h-11 file:rounded-lg file:border file:border-ink/25 file:bg-white file:px-3 file:font-semibold" onChange={(e) => void choosePhoto(e.target.files?.[0])} />
              </label>
              {image.photo && <Button variant="quiet" onClick={() => setImage(({ art, tint }) => ({ art, tint }))}>Use a drawing instead</Button>}
            </div>
          </div>
          {!image.photo && (
            <div className="mt-3 grid max-h-36 grid-cols-6 gap-1 overflow-y-auto rounded-lg border border-line p-1 sm:grid-cols-8">
              {artNames.map((art) => <button key={art} type="button" aria-label={`Use the ${art} drawing`} aria-pressed={image.art === art} onClick={() => setImage((i) => ({ ...i, art }))} className={`rounded p-1 ${image.art === art ? 'bg-brand-tint ring-2 ring-brand' : 'hover:bg-line'}`}><Art name={art} className="w-full" /></button>)}
            </div>
          )}
        </fieldset>
        <label className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" className="size-5" checked={available} onChange={(e) => setAvailable(e.target.checked)} />In stock</label>
        <div className="flex gap-3"><Button type="submit" busy={form.busy}>{product ? 'Save changes' : 'Add product'}</Button><Button variant="secondary" onClick={onClose}>Cancel</Button></div>
      </form>
    </Dialog>
  );
}
