
export interface DatabaseItem {
  id: number;
  type: 'Command' | 'Config' | 'Link' | 'Credential' | 'Note' | 'Image';
  content: string;
  tags: string[];
  created_at: string;
  updated_at: string;
  favorite: boolean;
  important: boolean;
  secure: boolean;
  category_id: number | null;
  project_id: string | null;
  owner_id: string;
  categories?: {
    id: number;
    name: string;
  } | null;
  profiles?: {
    id: string;
    email: string;
    role: 'USER' | 'ADMIN';
  } | null;
}

export interface DatabaseCategory {
  id: number;
  name: string;
  created_at: string;
}

export interface CreateItemData {
  type: 'Command' | 'Config' | 'Link' | 'Credential' | 'Note' | 'Image';
  content: string;
  tags?: string[];
  category_id?: number;
  project_id?: string;
  favorite?: boolean;
  important?: boolean;
  secure?: boolean;
}
