const { PrismaClient, MediaType, TermType } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding terms...');
  const statusReading = await prisma.taxonomyTerm.upsert({
    where: { type_slug: { type: TermType.STATUS, slug: 'reading' } },
    update: {},
    create: {
      type: TermType.STATUS,
      name: 'Читаю',
      slug: 'reading',
      media: [
        MediaType.BOOK,
        MediaType.COMIC,
        MediaType.ANIME,
        MediaType.MOVIE,
      ],
    },
  });
  const statusDone = await prisma.taxonomyTerm.upsert({
    where: { type_slug: { type: TermType.STATUS, slug: 'done' } },
    update: {},
    create: {
      type: TermType.STATUS,
      name: 'Завершено',
      slug: 'done',
      media: [
        MediaType.BOOK,
        MediaType.COMIC,
        MediaType.ANIME,
        MediaType.MOVIE,
      ],
    },
  });

  const catComics = await prisma.taxonomyTerm.upsert({
    where: { type_slug: { type: TermType.CATEGORY, slug: 'comics' } },
    update: {},
    create: {
      type: TermType.CATEGORY,
      name: 'Комиксы',
      slug: 'comics',
      media: [MediaType.COMIC],
    },
  });
  const catManhwa = await prisma.taxonomyTerm.upsert({
    where: { type_slug: { type: TermType.CATEGORY, slug: 'manhwa' } },
    update: {},
    create: {
      type: TermType.CATEGORY,
      name: 'Манхва',
      slug: 'manhwa',
      media: [MediaType.COMIC],
      parentId: catComics.id,
    },
  });

  const tagFantasy = await prisma.taxonomyTerm.upsert({
    where: { type_slug: { type: TermType.TAG, slug: 'fantasy' } },
    update: {},
    create: {
      type: TermType.TAG,
      name: 'Фэнтези',
      slug: 'fantasy',
      media: [
        MediaType.BOOK,
        MediaType.COMIC,
        MediaType.ANIME,
        MediaType.MOVIE,
      ],
    },
  });

  console.log('Seeding items...');
  const item1 = await prisma.libraryItem.create({
    data: {
      type: MediaType.COMIC,
      title: 'Solo Leveling',
      description: 'Манхва про охотников и порталы',
      statusTermId: statusReading.id,
    },
  });

  await prisma.itemTerm.createMany({
    data: [
      { itemId: item1.id, termId: catManhwa.id },
      { itemId: item1.id, termId: tagFantasy.id },
    ],
    skipDuplicates: true,
  });

  await prisma.note.create({
    data: {
      itemId: item1.id,
      title: 'Первая мысль',
      content: 'Очень бодрый старт, интересная система рангов.',
    },
  });

  console.log('Done.');
}
main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
