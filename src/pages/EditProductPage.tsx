import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useProducts } from '../hooks/useProducts';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { PhotoUpload } from '../components/ui/PhotoUpload';
import { Spinner } from '../components/ui/Spinner';
import { CROP_TYPES, CROP_LABELS, LOCATIONS, UNITS } from '../lib/constants';
import { compressImage } from '../lib/utils';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Product } from '../types';

export function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const { t, locale } = useLanguage();
  const { fetchProduct, updateProduct } = useProducts();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [form, setForm] = useState({ crop_type: '', title: '', description: '', quantity: '', unit: '', price_per_unit: '', location: '' });
  const [photo, setPhoto] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetchProduct(id).then(p => {
      if (p) {
        setProduct(p);
        setForm({
          crop_type: p.crop_type, title: p.title, description: p.description || '',
          quantity: String(p.quantity), unit: p.unit, price_per_unit: String(p.price_per_unit), location: p.location,
        });
      }
      setLoading(false);
    });
  }, [id, fetchProduct]);

  const set = (key: string, value: string) => setForm(f => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !profile) return;
    setSaving(true);
    setError('');

    let photo_url = product.photo_url;
    if (photo) {
      const compressed = await compressImage(photo);
      const fileName = `${profile.id}/${Date.now()}.jpg`;
      const { error: uploadErr } = await supabase.storage.from('product-photos').upload(fileName, compressed, { contentType: 'image/jpeg' });
      if (uploadErr) { setError(uploadErr.message); setSaving(false); return; }
      const { data: urlData } = supabase.storage.from('product-photos').getPublicUrl(fileName);
      photo_url = urlData.publicUrl;
    }

    const { error: updateErr } = await updateProduct(product.id, {
      crop_type: form.crop_type, title: form.title, description: form.description || null,
      quantity: parseFloat(form.quantity), unit: form.unit as 'kg' | 'tonne' | 'sac' | 'panier',
      price_per_unit: parseFloat(form.price_per_unit), location: form.location, photo_url,
    });

    if (updateErr) { setError(updateErr); setSaving(false); }
    else navigate('/my-products');
  };

  if (loading) return <Spinner />;
  if (!product) return <div className="p-4 text-center text-gray-500">{t('no_results')}</div>;

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold mb-4">{t('edit_product')}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{error}</div>}

        <PhotoUpload onFileSelect={setPhoto} currentUrl={product.photo_url} />
        <Select label={t('crop_type')} value={form.crop_type} onChange={e => set('crop_type', e.target.value)} options={CROP_TYPES.map(c => ({ value: c, label: CROP_LABELS[c]?.[locale] || c }))} />
        <Input label={t('title')} value={form.title} onChange={e => set('title', e.target.value)} required />
        <Input label={t('description')} value={form.description} onChange={e => set('description', e.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <Input label={t('quantity')} type="number" min="0" step="any" value={form.quantity} onChange={e => set('quantity', e.target.value)} required />
          <Select label={t('unit')} value={form.unit} onChange={e => set('unit', e.target.value)} options={UNITS.map(u => ({ value: u, label: t(`unit_${u}`) }))} />
        </div>
        <Input label={`${t('price_per_unit')} (FCFA)`} type="number" min="0" step="any" value={form.price_per_unit} onChange={e => set('price_per_unit', e.target.value)} required />
        <Select label={t('location')} value={form.location} onChange={e => set('location', e.target.value)} options={LOCATIONS.map(l => ({ value: l, label: l }))} />
        <Button type="submit" disabled={saving} className="w-full">{saving ? t('loading') : t('save')}</Button>
      </form>
    </div>
  );
}
