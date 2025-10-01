-- CreateEnum
CREATE TYPE "public"."MediaType" AS ENUM ('BOOK', 'COMIC', 'ANIME', 'MOVIE');

-- CreateEnum
CREATE TYPE "public"."TermType" AS ENUM ('STATUS', 'TAG', 'CATEGORY');

-- CreateTable
CREATE TABLE "public"."User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."LibraryItem" (
    "id" TEXT NOT NULL,
    "type" "public"."MediaType" NOT NULL,
    "title" TEXT NOT NULL,
    "originalTitle" TEXT,
    "description" TEXT,
    "coverUrl" TEXT,
    "year" INTEGER,
    "isFavorite" BOOLEAN NOT NULL DEFAULT false,
    "rating" INTEGER,
    "statusTermId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LibraryItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Note" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "title" TEXT,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Note_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."NoteImage" (
    "id" TEXT NOT NULL,
    "noteId" TEXT NOT NULL,
    "url" TEXT NOT NULL,

    CONSTRAINT "NoteImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."TaxonomyTerm" (
    "id" TEXT NOT NULL,
    "type" "public"."TermType" NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "media" "public"."MediaType"[],
    "parentId" TEXT,

    CONSTRAINT "TaxonomyTerm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ItemTerm" (
    "itemId" TEXT NOT NULL,
    "termId" TEXT NOT NULL,

    CONSTRAINT "ItemTerm_pkey" PRIMARY KEY ("itemId","termId")
);

-- CreateTable
CREATE TABLE "public"."ComicProgress" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "volume" INTEGER,
    "chapter" INTEGER,
    "note" TEXT,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ComicProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."_LibraryItemToUser" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_LibraryItemToUser_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_NoteToUser" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_NoteToUser_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_TaxonomyTermToUser" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_TaxonomyTermToUser_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "TaxonomyTerm_type_slug_key" ON "public"."TaxonomyTerm"("type", "slug");

-- CreateIndex
CREATE INDEX "_LibraryItemToUser_B_index" ON "public"."_LibraryItemToUser"("B");

-- CreateIndex
CREATE INDEX "_NoteToUser_B_index" ON "public"."_NoteToUser"("B");

-- CreateIndex
CREATE INDEX "_TaxonomyTermToUser_B_index" ON "public"."_TaxonomyTermToUser"("B");

-- AddForeignKey
ALTER TABLE "public"."LibraryItem" ADD CONSTRAINT "LibraryItem_statusTermId_fkey" FOREIGN KEY ("statusTermId") REFERENCES "public"."TaxonomyTerm"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Note" ADD CONSTRAINT "Note_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "public"."LibraryItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."NoteImage" ADD CONSTRAINT "NoteImage_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "public"."Note"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."TaxonomyTerm" ADD CONSTRAINT "TaxonomyTerm_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "public"."TaxonomyTerm"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ItemTerm" ADD CONSTRAINT "ItemTerm_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "public"."LibraryItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ItemTerm" ADD CONSTRAINT "ItemTerm_termId_fkey" FOREIGN KEY ("termId") REFERENCES "public"."TaxonomyTerm"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ComicProgress" ADD CONSTRAINT "ComicProgress_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "public"."LibraryItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_LibraryItemToUser" ADD CONSTRAINT "_LibraryItemToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."LibraryItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_LibraryItemToUser" ADD CONSTRAINT "_LibraryItemToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_NoteToUser" ADD CONSTRAINT "_NoteToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."Note"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_NoteToUser" ADD CONSTRAINT "_NoteToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_TaxonomyTermToUser" ADD CONSTRAINT "_TaxonomyTermToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."TaxonomyTerm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_TaxonomyTermToUser" ADD CONSTRAINT "_TaxonomyTermToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
