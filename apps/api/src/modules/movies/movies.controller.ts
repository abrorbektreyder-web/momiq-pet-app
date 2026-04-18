import { Controller, Get, Query } from '@nestjs/common';

type MovieDto = {
  id: string;
  title: string;
  slug: string;
  description: string;
  posterUrl: string;
  genres: string[];
  durationMin: number;
  releaseDate: string;
  rating: number;
};

const moviesSeed: MovieDto[] = [
  {
    id: 'movie_1',
    title: 'Velocity Horizon',
    slug: 'velocity-horizon',
    description: 'Street racing drama with high-speed action and emotional rivalry.',
    posterUrl:
      'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1200&q=80&auto=format&fit=crop',
    genres: ['Action', 'Racing'],
    durationMin: 129,
    releaseDate: '2026-01-15',
    rating: 8.7
  },
  {
    id: 'movie_2',
    title: 'Neon Drift',
    slug: 'neon-drift',
    description: 'A futuristic city race where every turn decides survival.',
    posterUrl:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1200&q=80&auto=format&fit=crop',
    genres: ['Sci-Fi', 'Action'],
    durationMin: 114,
    releaseDate: '2025-11-04',
    rating: 8.1
  },
  {
    id: 'movie_3',
    title: 'Quiet Mountain',
    slug: 'quiet-mountain',
    description: 'Slow-burn mystery in a remote mountain village.',
    posterUrl:
      'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=1200&q=80&auto=format&fit=crop',
    genres: ['Mystery', 'Drama'],
    durationMin: 102,
    releaseDate: '2024-09-21',
    rating: 7.8
  },
  {
    id: 'movie_4',
    title: 'Last Orbit',
    slug: 'last-orbit',
    description: 'A stranded crew fights time to return from deep space.',
    posterUrl:
      'https://images.unsplash.com/photo-1460881680858-30d872d5b530?w=1200&q=80&auto=format&fit=crop',
    genres: ['Sci-Fi', 'Thriller'],
    durationMin: 136,
    releaseDate: '2026-03-10',
    rating: 8.9
  }
];

type ItunesMovie = {
  trackId: number;
  trackName: string;
  trackViewUrl?: string;
  artworkUrl100?: string;
  releaseDate?: string;
  primaryGenreName?: string;
  longDescription?: string;
  shortDescription?: string;
};

@Controller('movies')
export class MoviesController {
  @Get()
  async listMovies(@Query('q') query?: string): Promise<MovieDto[]> {
    const realMovies = await this.getItunesMovies(query);
    if (realMovies.length > 0) return realMovies;

    if (!query) return moviesSeed;

    const q = query.toLowerCase().trim();
    const localFiltered = moviesSeed.filter((movie) =>
      [movie.title, movie.description, movie.slug, movie.genres.join(' ')].join(' ').toLowerCase().includes(q)
    );
    return localFiltered.length > 0 ? localFiltered : moviesSeed;
  }

  private async getItunesMovies(query?: string): Promise<MovieDto[]> {
    const term = query?.trim() ? query.trim() : 'top movie';
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=movie&limit=25`;
    try {
      const response = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!response.ok) return [];
      const data = (await response.json()) as { results?: ItunesMovie[] };
      const items = data.results ?? [];

      return items
        .filter((item) => !!item.trackId && !!item.trackName)
        .slice(0, 20)
        .map((item) => ({
          id: `itunes_${item.trackId}`,
          title: item.trackName,
          slug: item.trackName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
          description: item.longDescription || item.shortDescription || 'No description available.',
          posterUrl: item.artworkUrl100?.replace('100x100', '600x600') || '',
          genres: item.primaryGenreName ? [item.primaryGenreName] : [],
          durationMin: 0,
          releaseDate: item.releaseDate?.slice(0, 10) || 'Unknown',
          rating: 0
        }))
        .filter((movie) => !!movie.posterUrl);
    } catch {
      return [];
    }
  }
}
