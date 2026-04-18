import Link from 'next/link';

export default function WatchPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-10 md:px-8">
      <div className="glass mb-5 p-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold md:text-4xl">Player Demo</h1>
          <Link href="/" className="rounded-full border border-white/20 px-4 py-2 text-sm">
            Back
          </Link>
        </div>
        <p className="mt-2 text-[#d8def8]">
          Hozircha demo player. Keyingi bosqichda HLS.js + subtitle + shortcuts qo‘shamiz.
        </p>
      </div>

      <section className="glass p-4">
        <video
          controls
          className="w-full rounded-xl"
          poster="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1200&q=80"
        >
          <source
            src="https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
            type="video/mp4"
          />
        </video>
      </section>
    </main>
  );
}
