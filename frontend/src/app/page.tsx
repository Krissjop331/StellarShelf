import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl p-6">
      <section className="animated-border p-[2px]">
        <div className="rounded-2xl bg-neutral-950/70 p-10 ring-1 ring-white/10">
          <h1 className="bg-gradient-to-r from-indigo-300 via-cyan-200 to-fuchsia-300 bg-clip-text text-4xl font-black tracking-tight text-transparent md:text-5xl">
            Ваша мультимедийная библиотека
          </h1>
          <p className="mt-3 max-w-3xl text-neutral-300">
            Фиксируйте прочитанное и просмотренное, добавляйте заметки, статусы, категории и теги. Красиво. Быстро. С 3D-оформлением.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/new" className="rounded-lg bg-indigo-600 px-4 py-2 font-medium hover:bg-indigo-500">Добавить тайтл</Link>
            <Link href="/library" className="rounded-lg bg-white/10 px-4 py-2 hover:bg-white/15">Открыть библиотеку</Link>
            <Link href="/terms" className="rounded-lg bg-white/10 px-4 py-2 hover:bg-white/15">Термины (CRUD)</Link>
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          { title: 'Красивые карточки', text: 'Анимированные границы, подсветка обложки, плавный hover.' },
          { title: '3D-фон', text: 'Космический фон на всём сайте. Опция «уменьшить анимации» — уважаем.' },
          { title: 'Умные фильтры', text: 'Статус, категории, теги. Режим совпадения: любой/все. Сортировки.' },
        ].map((b, i) => (
          <div key={i} className="animated-border p-[2px]">
            <div className="rounded-xl bg-neutral-950/70 p-5 ring-1 ring-white/10">
              <div className="text-lg font-semibold">{b.title}</div>
              <div className="mt-1 text-neutral-300">{b.text}</div>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
