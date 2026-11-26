/// <reference types="jest" />
import { transformApodItem } from '@/features/astronomy/astronomyApi';
import { mergePaginatedArticles } from '@/features/news/newsApi';
import type { SnapiArticle, SnapiPaginatedResponse } from '@/features/news/types';

describe('API transformers and pagination deduplication', () => {
  it('strips HTML from NASA APOD explanation and resolves hdurl image', () => {
    const transformed = transformApodItem({
      date: '2026-11-26',
      post_id: 1518166,
      title: 'Eye in the Sky',
      permalink: 'https://science.nasa.gov/image-article/example/',
      media_type: 'image',
      explanation:
        '<strong>Explanation:</strong> A <a href="https://nasa.gov">spiral</a> galaxy.',
      credit: '<a href="https://example.com">Ignacio</a>',
      copyright: 'Ignacio',
      url: 'https://science.nasa.gov/image-article/example/',
      hdurl: 'https://assets.science.nasa.gov/example.jpg',
    });

    expect(transformed.explanation).toBe('A spiral galaxy.');
    expect(transformed.credit).toBe('Ignacio');
    expect(transformed.imageUrl).toBe(
      'https://assets.science.nasa.gov/example.jpg',
    );
  });

  it('deduplicates SNAPI articles when merging paginated responses', () => {
    const makeArticle = (id: number): SnapiArticle => ({
      id,
      title: `Article ${id}`,
      authors: [],
      url: `https://example.com/${id}`,
      image_url: null,
      news_site: 'SpaceNews',
      summary: 'Summary',
      published_at: '2026-11-26T00:00:00Z',
      updated_at: '2026-11-26T00:00:00Z',
    });

    const page1: SnapiPaginatedResponse<SnapiArticle> = {
      count: 3,
      next: 'next-url',
      previous: null,
      results: [makeArticle(1), makeArticle(2)],
    };

    const page2: SnapiPaginatedResponse<SnapiArticle> = {
      count: 3,
      next: null,
      previous: 'prev-url',
      results: [makeArticle(2), makeArticle(3)],
    };

    const merged = mergePaginatedArticles(page1, page2, 2);
    expect(merged.results.map((a) => a.id)).toEqual([1, 2, 3]);
  });
});
