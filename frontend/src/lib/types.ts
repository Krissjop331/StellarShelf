export type MediaType = 'BOOK' | 'COMIC' | 'ANIME' | 'MOVIE';
export type TermType = 'STATUS' | 'TAG' | 'CATEGORY';

export interface Term {
  id: string;
  type: TermType;
  name: string;
  slug: string;
  media: MediaType[];
  parentId?: string | null;
}

export interface ItemTerm {
  term: Term;
}

export interface NoteImage {
  id: string;
  url: string;
}
export interface Note {
  id: string;
  title?: string | null;
  content: string;
  images: NoteImage[];
  createdAt: string;
}

export interface Item {
  id: string;
  type: MediaType;
  title: string;
  originalTitle?: string | null;
  description?: string | null;
  coverUrl?: string | null;
  year?: number | null;
  isFavorite: boolean;
  rating?: number | null;
  statusTermId?: string | null;
  terms?: ItemTerm[];
  notes?: Note[];
}
export interface ComicProgress {
  id: string;
  itemId: string;
  volume?: number | null;
  chapter?: number | null;
  note?: string | null;
  at: string;
}

export interface Paginated<T> {
  items: T[];
  meta: { total: number; page: number; limit: number; pages: number };
}
