'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useFavoritesStore } from '../stores/favorites-store';

type Movie = {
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

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1';

export function DiscoverClient() {
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);
  const { toggleFavorite, isFavorite, favorites, hasHydrated } = useFavoritesStore();

  const featured = useMemo(() => movies.slice(0, 5), [movies]);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => {
        if (featured.length === 0) return 0;
        return (prev + 1) % featured.length;
      });
    }, 3500);
    return () => clearInterval(timer);
  }, [featured.length]);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const activeQuery = submittedQuery.trim() || query.trim();
        const params = activeQuery ? `?q=${encodeURIComponent(activeQuery)}` : '';
        const res = await fetch(`${API_BASE}/movies${params}`);
        const data = (await res.json()) as Movie[];
        setMovies(Array.isArray(data) ? data : []);
      } catch {
        setMovies([]);
      } finally {
        setLoading(false);
      }
    };

    const debounced = setTimeout(run, 300);
    return () => clearTimeout(debounced);
  }, [query, submittedQuery]);

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 md:px-8">
      <div className="glass mb-5 p-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold md:text-4xl">AI Discovery</h1>
          <div className="flex gap-2">
            <Link href="/favorites" className="rounded-full border border-[#7be495]/50 px-4 py-2 text-sm text-[#7be495]">
              Izbranniy ({favorites.length})
            </Link>
            <Link href="/" className="rounded-full border border-white/20 px-4 py-2 text-sm">
              Back
            </Link>
          </div>
        </div>
        <form
          className="mt-4 flex flex-col gap-2 md:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmittedQuery(query);
          }}
        >
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Real kinolar qidirish: avengers, batman, race..."
            className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm outline-none ring-[#7be495] placeholder:text-[#a4afcf] focus:ring-2"
          />
          <button
            type="submit"
            className="rounded-xl border border-[#7be495]/60 bg-[#7be495]/20 px-5 py-3 text-sm font-medium text-[#dfffe7]"
          >
            Qidirish
          </button>
        </form>
      </div>

      <section className="glass mb-5 overflow-hidden p-3">
        {featured.length > 0 ? (
          <AnimatePresence mode="wait">
            <motion.article
              key={featured[activeSlide].id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="grid gap-4 md:grid-cols-[1.1fr_1fr]"
            >
              <div className="relative h-56 overflow-hidden rounded-2xl md:h-80">
                <Image src={featured[activeSlide].posterUrl} alt={featured[activeSlide].title} fill className="object-cover" />
              </div>
              <div className="p-2">
                <p className="text-xs uppercase tracking-[0.25em] text-[#a4afcf]">Featured</p>
                <h2 className="mt-2 text-2xl font-semibold md:text-4xl">{featured[activeSlide].title}</h2>
                <p className="mt-3 text-sm text-[#d8def8]">{featured[activeSlide].description}</p>
                <p className="mt-3 text-sm text-[#d8def8]">
                  {featured[activeSlide].genres.join(', ')} | {featured[activeSlide].releaseDate}
                </p>
                <p className="mt-1 text-sm text-[#7be495]">Rating: {featured[activeSlide].rating}</p>
              </div>
            </motion.article>
          </AnimatePresence>
        ) : (
          <p className="p-4 text-sm text-[#d8def8]">Featured kontent topilmadi.</p>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading && <p className="text-sm text-[#d8def8]">Yuklanmoqda...</p>}
        {!loading && movies.length === 0 && (
          <p className="text-sm text-[#d8def8]">Natija topilmadi. API key kiritilganini tekshiring.</p>
        )}
        {!loading &&
          movies.map((movie, index) => (
            <motion.article
              key={movie.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03, duration: 0.25 }}
              className="glass overflow-hidden"
            >
              <div className="relative h-64 w-full">
                <Image src={movie.posterUrl} alt={movie.title} fill className="object-cover" />
              </div>
              <div className="p-4">
                <h3 className="text-lg font-semibold">{movie.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-[#d8def8]">{movie.description}</p>
                <p className="mt-2 text-xs text-[#d8def8]">{movie.genres.join(', ') || 'Genre unavailable'}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm text-[#7be495]">{movie.rating}</span>
                  <button
                    type="button"
                    onClick={() =>
                      toggleFavorite({
                        id: movie.id,
                        title: movie.title,
                        posterUrl: movie.posterUrl,
                        releaseDate: movie.releaseDate,
                        rating: movie.rating
                      })
                    }
                    disabled={!hasHydrated}
                    className="rounded-lg border border-white/25 px-3 py-2 text-xs hover:border-[#7be495]/70"
                  >
                    {isFavorite(movie.id) ? 'Izbranniydan Olish' : 'Izbranniyga Qo`shish'}
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
      </section>
    </main>
  );
}
