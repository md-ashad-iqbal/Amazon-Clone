import { useState, FormEvent } from 'react';
import { ImagePlus, Plus, Trash2, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { CATEGORIES, COLOR_SWATCH_MAP, JEANS_COLORS, JEANS_SIZES } from '@/data/categories';
import { apiClient } from '@/services/api';
import type { CategoryKey, Product } from '@/types';
import { compressAndUploadImage } from '@/utils/imageUpload';

interface ProductFormModalProps {
  initial?: Product | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function ProductFormModal({ initial, onClose, onSaved }: ProductFormModalProps) {
  const isEdit = Boolean(initial);

  const [name, setName] = useState(initial?.name || '');
  const [brand, setBrand] = useState(initial?.brand || 'KGN Denim');
  const [category, setCategory] = useState<CategoryKey>(initial?.category || 'wide-leg-jeans');
  const [subcategory, setSubcategory] = useState(initial?.subcategory || 'Signature Denim');
  const [price, setPrice] = useState(String(initial?.price ?? 1499));
  const [originalPrice, setOriginalPrice] = useState(String(initial?.originalPrice ?? 2299));
  const [stock, setStock] = useState(String(initial?.stock ?? 20));
  const [fabric, setFabric] = useState(initial?.fabric || '100% Cotton 13 oz Denim');
  const [description, setDescription] = useState(initial?.description || '');
  const [colors, setColors] = useState<string[]>(
    initial?.colors?.length ? initial.colors : ['Classic Blue'],
  );
  const [sizes, setSizes] = useState<string[]>(
    initial?.sizes?.length ? initial.sizes : ['28', '30', '32', '34', '36'],
  );
  const [images, setImages] = useState<string[]>(initial?.images || []);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const [featured, setFeatured] = useState(Boolean(initial?.featured));
  const [bestSeller, setBestSeller] = useState(Boolean(initial?.bestSeller));
  const [newArrival, setNewArrival] = useState(Boolean(initial?.newArrival));
  const [trending, setTrending] = useState(Boolean(initial?.trending));
  const [published, setPublished] = useState(initial?.published !== false);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const toggleColor = (c: string) => {
    setColors((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  const toggleSize = (s: string) => {
    setSizes((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const url = await compressAndUploadImage(file);
        uploadedUrls.push(url);
      }
      setImages((prev) => [...prev, ...uploadedUrls]);
      toast.success(`Uploaded ${uploadedUrls.length} image(s)`);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      toast.error(e.response?.data?.message || e.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const addImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) {
      toast.error('Product name and description are required.');
      return;
    }
    if (colors.length === 0) {
      toast.error('Select at least one colour.');
      return;
    }
    if (sizes.length === 0) {
      toast.error('Select at least one waist size.');
      return;
    }

    setSaving(true);
    try {
      const fitLabel =
        CATEGORIES.find((c) => c.key === category)?.label.replace(' Jeans', '') || 'Denim';
      const payload = {
        name: name.trim(),
        brand: brand.trim() || 'KGN Denim',
        category,
        subcategory: subcategory.trim() || 'Signature Denim',
        price: Number(price),
        originalPrice: Math.max(Number(price), Number(originalPrice) || Number(price)),
        stock: Math.max(0, Number(stock) || 0),
        fabric: fabric.trim(),
        fit: fitLabel,
        description: description.trim(),
        colors,
        sizes,
        images: images.length > 0 ? images : ['/images/jeans/pexels-10133274.jpg'],
        featured,
        bestSeller,
        newArrival,
        trending,
        published,
      };

      if (isEdit && initial) {
        await apiClient.put(`/admin/products/${initial.id}`, payload);
        toast.success('Product updated!');
      } else {
        await apiClient.post('/admin/products', payload);
        toast.success('New jeans product created!');
      }
      onSaved();
      onClose();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      toast.error(axiosErr.response?.data?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/70 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <h2 className="font-serif text-2xl font-bold text-navy-900">
            {isEdit ? 'Edit Jeans Product' : 'Add New Jeans Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700">Product Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sky Blue Vintage Wide Leg Jeans"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryKey)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-navy-900 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">Denim Line / Brand</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">Selling Price (₹) *</label>
              <input
                type="number"
                required
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">Original MRP (₹)</label>
              <input
                type="number"
                min={0}
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">Stock Quantity *</label>
              <input
                type="number"
                required
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">Fabric Composition</label>
              <input
                type="text"
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
                placeholder="e.g. 98% Cotton, 2% Elastane Denim"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">Sub-style / Wash Tag</label>
              <input
                type="text"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="e.g. High-Rise, Vintage Wash"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">Description *</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the silhouette, wash, pockets, and comfort..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-navy-900 focus:outline-none"
            />
          </div>

          {/* Colours */}
          <div>
            <label className="block text-xs font-bold text-slate-700">Available Colours</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {JEANS_COLORS.map((c) => {
                const active = colors.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleColor(c)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                      active
                        ? 'border-navy-900 bg-navy-900 text-white'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/20"
                      style={{ backgroundColor: COLOR_SWATCH_MAP[c] || '#2563EB' }}
                    />
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sizes */}
          <div>
            <label className="block text-xs font-bold text-slate-700">Available Waist Sizes</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {JEANS_SIZES.map((s) => {
                const active = sizes.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSize(s)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${
                      active
                        ? 'border-navy-900 bg-navy-900 text-white'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Images Upload & Management */}
          <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-700">
                Product Images ({images.length})
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-navy-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-navy-800">
                <Upload className="h-3.5 w-3.5 text-brass-400" />
                {uploading ? 'Uploading...' : 'Upload Photo(s)'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={uploading}
                  onChange={(e) => handleFileUpload(e.target.files)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="mt-3 flex gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Or paste an image URL (/images/jeans/... or https://...)"
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-navy-900 focus:outline-none"
              />
              <button type="button" onClick={addImageUrl} className="btn-secondary px-3 py-2 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Add URL
              </button>
            </div>

            {images.length > 0 ? (
              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
                {images.map((imgSrc, idx) => (
                  <div key={`${imgSrc}-${idx}`} className="group relative overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
                    <img src={imgSrc} alt={`Preview ${idx + 1}`} className="aspect-[4/5] w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove image"
                      className="absolute right-1.5 top-1.5 rounded-full bg-rose-600 p-1 text-white shadow hover:bg-rose-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                    {idx === 0 && (
                      <span className="absolute bottom-1 left-1 rounded bg-navy-900/80 px-1.5 py-0.5 text-[9px] font-bold text-white">
                        Primary
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                <ImagePlus className="h-4 w-4" />
                Upload or add at least one product photograph.
              </div>
            )}
          </div>

          {/* Merchandising Flags */}
          <div className="flex flex-wrap gap-4 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200 text-xs font-semibold text-slate-800">
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="h-4 w-4 accent-navy-900" />
              Published (Visible on Store)
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="h-4 w-4 accent-navy-900" />
              Featured
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={bestSeller} onChange={(e) => setBestSeller(e.target.checked)} className="h-4 w-4 accent-navy-900" />
              Best Seller
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={newArrival} onChange={(e) => setNewArrival(e.target.checked)} className="h-4 w-4 accent-navy-900" />
              New Arrival
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={trending} onChange={(e) => setTrending(e.target.checked)} className="h-4 w-4 accent-navy-900" />
              Trending
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving || uploading} className="btn-primary">
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
