/*
  Warnings:

  - You are about to drop the column `note` on the `ComicProgress` table. All the data in the column will be lost.
  - You are about to drop the column `isFavorite` on the `LibraryItem` table. All the data in the column will be lost.
  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_LibraryItemToUser` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_NoteToUser` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_TaxonomyTermToUser` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[itemId,termId]` on the table `ItemTerm` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `updatedAt` to the `TaxonomyTerm` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."ComicProgress" DROP CONSTRAINT "ComicProgress_itemId_fkey";

-- DropForeignKey
ALTER TABLE "public"."ItemTerm" DROP CONSTRAINT "ItemTerm_itemId_fkey";

-- DropForeignKey
ALTER TABLE "public"."ItemTerm" DROP CONSTRAINT "ItemTerm_termId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Note" DROP CONSTRAINT "Note_itemId_fkey";

-- DropForeignKey
ALTER TABLE "public"."NoteImage" DROP CONSTRAINT "NoteImage_noteId_fkey";

-- DropForeignKey
ALTER TABLE "public"."_LibraryItemToUser" DROP CONSTRAINT "_LibraryItemToUser_A_fkey";

-- DropForeignKey
ALTER TABLE "public"."_LibraryItemToUser" DROP CONSTRAINT "_LibraryItemToUser_B_fkey";

-- DropForeignKey
ALTER TABLE "public"."_NoteToUser" DROP CONSTRAINT "_NoteToUser_A_fkey";

-- DropForeignKey
ALTER TABLE "public"."_NoteToUser" DROP CONSTRAINT "_NoteToUser_B_fkey";

-- DropForeignKey
ALTER TABLE "public"."_TaxonomyTermToUser" DROP CONSTRAINT "_TaxonomyTermToUser_A_fkey";

-- DropForeignKey
ALTER TABLE "public"."_TaxonomyTermToUser" DROP CONSTRAINT "_TaxonomyTermToUser_B_fkey";

-- AlterTable
ALTER TABLE "public"."ComicProgress" DROP COLUMN "note";

-- AlterTable
ALTER TABLE "public"."LibraryItem" DROP COLUMN "isFavorite";

-- AlterTable
ALTER TABLE "public"."TaxonomyTerm" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "media" SET DEFAULT ARRAY[]::"public"."MediaType"[];

-- DropTable
DROP TABLE "public"."User";

-- DropTable
DROP TABLE "public"."_LibraryItemToUser";

-- DropTable
DROP TABLE "public"."_NoteToUser";

-- DropTable
DROP TABLE "public"."_TaxonomyTermToUser";

-- CreateIndex
CREATE UNIQUE INDEX "ItemTerm_itemId_termId_key" ON "public"."ItemTerm"("itemId", "termId");

-- AddForeignKey
ALTER TABLE "public"."ItemTerm" ADD CONSTRAINT "ItemTerm_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "public"."LibraryItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ItemTerm" ADD CONSTRAINT "ItemTerm_termId_fkey" FOREIGN KEY ("termId") REFERENCES "public"."TaxonomyTerm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Note" ADD CONSTRAINT "Note_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "public"."LibraryItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."NoteImage" ADD CONSTRAINT "NoteImage_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "public"."Note"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ComicProgress" ADD CONSTRAINT "ComicProgress_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "public"."LibraryItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
