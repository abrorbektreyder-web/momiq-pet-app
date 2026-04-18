'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useFavoritesStore } from '../stores/favorites-store';

export default function FavoritesPage() {
  const { favorites, toggleFavorite, hasHydrated } = useFavoritesStore();

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 md:px-8">
      <div className="glass mb-5 p-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold md:text-4xl">Izbranniy</h1>
          <div className="flex gap-2">
            <Link href="/discover" className="rounded-full border border-white/20 px-4 py-2 text-sm">
              Discover
            </Link>
            <Link href="/" className="rounded-full border border-white/20 px-4 py-2 text-sm">
              Back
            </Link>
          </div>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {hasHydrated && favorites.length === 0 && (
          <p className="text-sm text-[#d8def8]">Hozircha izbranniy bo‘sh. Discover sahifasidan qo‘shing.</p>
        )}
        {favorites.map((movie) => (
          <article key={movie.id} className="glass overflow-hidden">
            <div className="relative h-64 w-full">
              <Image src={movie.posterUrl} alt={movie.title} fill className="object-cover" />
            </div>
            <div className="p-4">
              <h3 className="text-lg font-semibold">{movie.title}</h3>
              <p className="mt-1 text-xs text-[#d8def8]">{movie.releaseDate}</p>
              <p className="mt-1 text-sm text-[#7be495]">Rating: {movie.rating}</p>
              <button
                type="button"
                onClick={() => toggleFavorite(movie)}
                className="mt-3 rounded-lg border border-white/25 px-3 py-2 text-xs hover:border-[#7be495]/70"
              >
                Olib tashlash
              </button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
