import { apiClient } from '@/services/api';
import type { Category, Product, ProductListQuery, ProductListResult } from '@/types';

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  daysAgo: number;
}

export async function listProducts(query: ProductListQuery = {}): Promise<ProductListResult> {
  const params: Record<string, string | number> = {};
  if (query.query?.trim()) params.q = query.query.trim();
  if (query.category) params.category = query.category;
  if (query.color) params.color = query.color;
  if (query.size) params.size = query.size;
  if (query.minPrice !== undefined) params.minPrice = query.minPrice;
  if (query.maxPrice !== undefined) params.maxPrice = query.maxPrice;
  if (query.minRating !== undefined) params.minRating = query.minRating;
  if (query.minDiscount !== undefined) params.minDiscount = query.minDiscount;
  if (query.brands?.length) params.brands = query.brands.join(',');
  if (query.inStockOnly) params.inStockOnly = '1';
  if (query.dealsOnly) params.dealsOnly = '1';
  if (query.featured) params.featured = '1';
  if (query.bestSeller) params.bestSeller = '1';
  if (query.newArrival) params.newArrival = '1';
  if (query.trending) params.trending = '1';
  if (query.sort) params.sort = query.sort;
  if (query.page) params.page = query.page;
  if (query.pageSize) params.pageSize = query.pageSize;

  const res = await apiClient.get('/products', { params });
  return {
    items: res.data.items || [],
    total: res.data.total ?? 0,
    page: res.data.page ?? 1,
    pageCount: res.data.pageCount ?? 1,
  };
}

export async function getProductById(id: string): Promise<Product | null> {
  try {
    const res = await apiClient.get(`/products/${encodeURIComponent(id)}`);
    return res.data.product ?? null;
  } catch {
    return null;
  }
}

export async function getCategories(): Promise<Category[]> {
  const res = await apiClient.get('/products/categories');
  return res.data.categories || [];
}

export async function getSearchSuggestions(query: string): Promise<Product[]> {
  const term = query.trim();
  if (!term) return [];
  try {
    const res = await apiClient.get('/products/suggestions', { params: { q: term } });
    return res.data.suggestions || [];
  } catch {
    return [];
  }
}

export async function getRelatedProducts(product: Product, limit = 8): Promise<Product[]> {
  try {
    const res = await apiClient.get(`/products/${encodeURIComponent(product.id)}/related`);
    const list: Product[] = res.data.related || [];
    return list.slice(0, limit);
  } catch {
    return [];
  }
}

export async function getBrands(category?: Product['category']): Promise<string[]> {
  try {
    const res = await apiClient.get('/products/brands', {
      params: category ? { category } : undefined,
    });
    return res.data.brands || [];
  } catch {
    return [];
  }
}

export async function getColors(category?: Product['category']): Promise<string[]> {
  try {
    const res = await apiClient.get('/products/colors', {
      params: category ? { category } : undefined,
    });
    return res.data.colors || [];
  } catch {
    return [];
  }
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (!ids.length) return [];
  const results = await Promise.all(ids.map((id) => getProductById(id)));
  return results.filter((p): p is Product => Boolean(p));
}

const SAMPLE_REVIEWS: Omit<ProductReview, 'id' | 'rating'>[] = [
  {
    author: 'Faisal A.',
    title: 'Great denim weight and clean stitching',
    body: 'The fit feels tailored right out of the bag and the fabric holds its shape well after washing.',
    daysAgo: 5,
  },
  {
    author: 'Zoya R.',
    title: 'Comfortable all-day wear',
    body: 'Really happy with the wash tone and waist comfort. Quick response from KGN GARMENTS on WhatsApp too.',
    daysAgo: 14,
  },
  {
    author: 'Salman M.',
    title: 'Worth every rupee',
    body: 'Bought from the Okhla store collection—solid copper rivets and true-to-size waist fit.',
    daysAgo: 29,
  },
];

export function getSampleReviews(product: Product): Promise<ProductReview[]> {
  const offsets = [0.5, 0, -0.5];
  return Promise.resolve(
    SAMPLE_REVIEWS.map((review, index) => ({
      ...review,
      id: `${product.id}-review-${index}`,
      rating: Math.min(5, Math.max(1, Math.round((product.rating || 4.5) + offsets[index]))),
    })),
  );
}
