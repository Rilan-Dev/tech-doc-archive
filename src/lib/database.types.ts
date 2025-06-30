
export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: number;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: number;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: number;
          name?: string;
          created_at?: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          role: 'USER' | 'ADMIN';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          role?: 'USER' | 'ADMIN';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          role?: 'USER' | 'ADMIN';
          created_at?: string;
          updated_at?: string;
        };
      };
      items: {
        Row: {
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
          owner_id: string;
        };
        Insert: {
          id?: number;
          type: 'Command' | 'Config' | 'Link' | 'Credential' | 'Note' | 'Image';
          content: string;
          tags?: string[];
          created_at?: string;
          updated_at?: string;
          favorite?: boolean;
          important?: boolean;
          secure?: boolean;
          category_id?: number | null;
          owner_id: string;
        };
        Update: {
          id?: number;
          type?: 'Command' | 'Config' | 'Link' | 'Credential' | 'Note' | 'Image';
          content?: string;
          tags?: string[];
          created_at?: string;
          updated_at?: string;
          favorite?: boolean;
          important?: boolean;
          secure?: boolean;
          category_id?: number | null;
          owner_id?: string;
        };
      };
      item_versions: {
        Row: {
          id: number;
          item_id: number;
          content: string;
          tags: string[];
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          id?: number;
          item_id: number;
          content: string;
          tags?: string[];
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          id?: number;
          item_id?: number;
          content?: string;
          tags?: string[];
          updated_at?: string;
          updated_by?: string | null;
        };
      };
    };
  };
}
