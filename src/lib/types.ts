
export interface User {
  id: number;
  email: string;
  role: UserRole;
}

export interface Category {
  id: number;
  name: string;
  itemCount?: number;
}

export interface Item {
  id: number;
  type: ItemType;
  content: string;
  tags: string[];
  createdAt: string;
  favorite: boolean;
  important: boolean;
  secure: boolean;
  category: Category;
  owner: User;
  versions?: ItemVersion[];
}

export interface ItemVersion {
  id: number;
  itemId: number;
  content: string;
  tags: string[];
  updatedAt: string;
  updatedBy: number;
}

export enum ItemType {
  Command = 'Command',
  Config = 'Config',
  Link = 'Link',
  Credential = 'Credential',
  Note = 'Note',
  Image = 'Image'
}

export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export interface CreateItemInput {
  type: ItemType;
  content: string;
  tags: string[];
  categoryId: number;
  secure?: boolean;
  favorite?: boolean;
  important?: boolean;
}

export interface FilterOptions {
  search?: string;
  tags?: string[];
  type?: ItemType;
  favorite?: boolean;
  important?: boolean;
  secure?: boolean;
}
