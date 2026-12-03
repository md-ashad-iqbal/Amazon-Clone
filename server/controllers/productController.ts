import { Request, Response } from 'express';
import { isDbConnected } from '../config/db.js';
import { ProductModel } from '../models/Product.js';
import { CategoryModel } from '../models/Category.js';
import { inMemoryStore } from '../store/inMemoryStore.js';
import { ProductData } from '../data/initialProducts.js';
import { INITIAL_CATEGORIES } from '../data/initialCategories.js';
import { searchAndRankProducts } from '../utils/searchEngine.js';

function normalizeProductDoc(doc: Record<string, unknown>): ProductData {
  const specsRaw = doc.specs;
  const specs: Record<string, string> =
    specsRaw instanceof Map
      ? Object.fromEntries(specsRaw.entries())
      : typeof specsRaw === 'object' && specsRaw !== null
        ? (specsRaw as Record<string, string>)
        : {};

  return {
    id: String(doc.id || ''),
    name: String(doc.name || ''),
    brand: String(doc.brand || 'KGN Denim'),
    category: doc.category as ProductData['category'],
    subcategory: String(doc.subcategory || ''),
    price: Number(doc.price || 0),
    originalPrice: Number(doc.originalPrice || doc.price || 0),
    rating: Number(doc.rating ?? 4.5),
    reviewCount: Number(doc.reviewCount ?? 0),
    stock: Number(doc.stock ?? 0),
    images: Array.isArray(doc.images) ? (doc.images as string[]) : [],
    colors: Array.isArray(doc.colors) && doc.colors.length ? (doc.colors as string[]) : ['Classic Blue'],
    sizes: Array.isArray(doc.sizes) && doc.sizes.length ? (doc.sizes as string[]) : ['28', '30', '32', '34', '36'],
    fabric: String(doc.fabric || '100% Cotton Denim'),
    fit: String(doc.fit || 'Regular'),
    description: String(doc.description || ''),
    specs,
    featured: Boolean(doc.featured),
    bestSeller: Boolean(doc.bestSeller),
    newArrival: Boolean(doc.newArrival),
    trending: Boolean(doc.trending),
    published: doc.published !== false,
    createdAt: doc.createdAt ? new Date(doc.createdAt as string | Date).toISOString() : new Date().toISOString(),
    deliveryDays: Number(doc.deliveryDays ?? 3),
    tags: Array.isArray(doc.tags) ? (doc.tags as string[]) : [],
  };
}

export async function loadAllProducts(includeUnpublished = false): Promise<ProductData[]> {
  let list: ProductData[] = [];
  if (isDbConnected()) {
    const docs = await ProductModel.find().lean();
    list = docs.map((d) => normalizeProductDoc(d as unknown as Record<string, unknown>));
  } else {
    list = inMemoryStore.getAllProducts();
  }
  return includeUnpublished ? list : list.filter((p) => p.published !== false);
}

export async function getProducts(req: Request, res: Response): Promise<void> {
  try {
    const {
      q,
      category,
      color,
      size,
      minPrice,
      maxPrice,
      minRating,
      minDiscount,
      brands,
      inStockOnly,
      dealsOnly,
      featured,
      bestSeller,
      newArrival,
      trending,
      sort = 'featured',
      page = '1',
      pageSize = '12',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(pageSize as string, 10) || 12));

    let filtered = await loadAllProducts(false);

    const hasSearchQuery = Boolean(q && typeof q === 'string' && q.trim());
    if (hasSearchQuery) {
      filtered = searchAndRankProducts(filtered, (q as string).trim());
    }

    if (category && typeof category === 'string') {
      filtered = filtered.filter((p) => p.category === category);
    }

    if (color && typeof color === 'string') {
      const target = color.toLowerCase().trim();
      filtered = filtered.filter((p) => p.colors.some((c) => c.toLowerCase() === target));
    }

    if (size && typeof size === 'string') {
      const targetSize = size.trim();
      filtered = filtered.filter((p) => p.sizes.includes(targetSize));
    }

    if (minPrice) {
      const min = parseFloat(minPrice as string);
      if (!isNaN(min)) filtered = filtered.filter((p) => p.price >= min);
    }

    if (maxPrice) {
      const max = parseFloat(maxPrice as string);
      if (!isNaN(max)) filtered = filtered.filter((p) => p.price <= max);
    }

    if (minRating) {
      const rating = parseFloat(minRating as string);
      if (!isNaN(rating)) filtered = filtered.filter((p) => p.rating >= rating);
    }

    if (minDiscount) {
      const disc = parseFloat(minDiscount as string);
      if (!isNaN(disc)) {
        filtered = filtered.filter((p) => {
          if (!p.originalPrice || p.originalPrice <= p.price) return false;
          const pct = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
          return pct >= disc;
        });
      }
    }

    if (brands) {
      const brandList = Array.isArray(brands)
        ? (brands as string[])
        : (brands as string).split(',').map((b) => b.trim()).filter(Boolean);
      if (brandList.length > 0) {
        filtered = filtered.filter((p) => brandList.includes(p.brand));
      }
    }

    if (inStockOnly === 'true' || inStockOnly === '1') {
      filtered = filtered.filter((p) => p.stock > 0);
    }

    if (dealsOnly === 'true' || dealsOnly === '1') {
      filtered = filtered.filter((p) => {
        if (!p.originalPrice || p.originalPrice <= p.price) return false;
        const discount = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
        return discount >= 25;
      });
    }

    if (featured === 'true' || featured === '1') {
      filtered = filtered.filter((p) => p.featured);
    }
    if (bestSeller === 'true' || bestSeller === '1') {
      filtered = filtered.filter((p) => p.bestSeller);
    }
    if (newArrival === 'true' || newArrival === '1') {
      filtered = filtered.filter((p) => p.newArrival);
    }
    if (trending === 'true' || trending === '1') {
      filtered = filtered.filter((p) => p.trending);
    }

    if (!hasSearchQuery || sort !== 'featured') {
      switch (sort) {
        case 'price-asc':
          filtered.sort((a, b) => a.price - b.price);
          break;
        case 'price-desc':
          filtered.sort((a, b) => b.price - a.price);
          break;
        case 'rating':
          filtered.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
          break;
        case 'newest':
          filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          break;
        case 'bestseller':
          filtered.sort((a, b) => Number(b.bestSeller) - Number(a.bestSeller) || b.reviewCount - a.reviewCount);
          break;
        case 'featured':
        default:
          filtered.sort((a, b) => Number(b.featured) - Number(a.featured) || b.reviewCount - a.reviewCount);
          break;
      }
    }

    const total = filtered.length;
    const pageCount = Math.max(1, Math.ceil(total / limit));
    const validPage = Math.min(pageNum, pageCount);
    const start = (validPage - 1) * limit;
    const items = filtered.slice(start, start + limit);

    res.json({
      success: true,
      items,
      total,
      page: validPage,
      pageCount,
      pageSize: limit,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function getProductById(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id || '');

    let product: ProductData | undefined | null = null;
    if (isDbConnected()) {
      const doc = await ProductModel.findOne({ id }).lean();
      if (doc) product = normalizeProductDoc(doc as unknown as Record<string, unknown>);
    } else {
      product = inMemoryStore.getProductById(id);
    }

    if (!product || product.published === false) {
      res.status(404).json({ success: false, message: 'Product not found.' });
      return;
    }

    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function getCategories(_req: Request, res: Response): Promise<void> {
  try {
    const products = await loadAllProducts(false);
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    }

    let cats = INITIAL_CATEGORIES;
    if (isDbConnected()) {
      const docs = await CategoryModel.find().sort({ displayOrder: 1 }).lean();
      if (docs.length > 0) {
        cats = docs.map((d) => ({
          key: d.key as ProductData['category'],
          label: d.label,
          description: d.description,
          bannerImage: d.bannerImage,
          cardImage: d.cardImage,
          displayOrder: d.displayOrder,
        }));
      }
    } else {
      cats = inMemoryStore.getAllCategories();
    }

    const enriched = cats.map((c) => ({
      ...c,
      productCount: counts.get(c.key) || 0,
    }));

    res.json({ success: true, categories: enriched });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function getBrands(req: Request, res: Response): Promise<void> {
  try {
    const { category } = req.query;
    const all = await loadAllProducts(false);
    const filtered = category ? all.filter((p) => p.category === category) : all;
    const brands = Array.from(new Set(filtered.map((p) => p.brand))).sort((a, b) => a.localeCompare(b));
    res.json({ success: true, brands });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function getColors(req: Request, res: Response): Promise<void> {
  try {
    const { category } = req.query;
    const all = await loadAllProducts(false);
    const filtered = category ? all.filter((p) => p.category === category) : all;
    const colors = Array.from(new Set(filtered.flatMap((p) => p.colors))).sort((a, b) => a.localeCompare(b));
    res.json({ success: true, colors });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function getSuggestions(req: Request, res: Response): Promise<void> {
  try {
    const q = ((req.query.q as string) || '').trim();
    if (!q) {
      res.json({ success: true, suggestions: [] });
      return;
    }

    const all = await loadAllProducts(false);
    const matches = searchAndRankProducts(all, q).slice(0, 6);
    res.json({ success: true, suggestions: matches });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function getRelatedProducts(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id || '');
    const all = await loadAllProducts(false);
    const product = all.find((p) => p.id === id);
    if (!product) {
      res.json({ success: true, related: [] });
      return;
    }

    const related = all
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, 8);

    res.json({ success: true, related });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}
