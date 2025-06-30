
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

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

export const useItems = () => {
  const [items, setItems] = useState<DatabaseItem[]>([]);
  const [categories, setCategories] = useState<DatabaseCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchItems = async () => {
    try {
      const { data, error } = await supabase
        .from('items')
        .select(`
          *,
          categories (id, name),
          profiles (id, email, role)
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching items:', error);
        toast.error('Failed to load items');
        return;
      }

      // Type assertion to handle the Supabase response properly
      const typedItems = (data || []).map(item => ({
        ...item,
        categories: item.categories || null,
        profiles: item.profiles || null
      })) as DatabaseItem[];

      setItems(typedItems);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to load items');
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');

      if (error) {
        console.error('Error fetching categories:', error);
        return;
      }

      setCategories(data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const createItem = async (itemData: {
    type: 'Command' | 'Config' | 'Link' | 'Credential' | 'Note' | 'Image';
    content: string;
    tags?: string[];
    category_id?: number;
    favorite?: boolean;
    important?: boolean;
    secure?: boolean;
  }) => {
    if (!user) {
      toast.error('You must be logged in to create items');
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('items')
        .insert([{
          ...itemData,
          owner_id: user.id,
          tags: itemData.tags || []
        }])
        .select()
        .single();

      if (error) {
        console.error('Error creating item:', error);
        toast.error('Failed to create item');
        return null;
      }

      toast.success('Item created successfully');
      await fetchItems();
      return data;
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to create item');
      return null;
    }
  };

  const updateItem = async (id: number, updates: Partial<DatabaseItem>) => {
    if (!user) {
      toast.error('You must be logged in to update items');
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('items')
        .update(updates)
        .eq('id', id)
        .eq('owner_id', user.id)
        .select()
        .single();

      if (error) {
        console.error('Error updating item:', error);
        toast.error('Failed to update item');
        return null;
      }

      toast.success('Item updated successfully');
      await fetchItems();
      return data;
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to update item');
      return null;
    }
  };

  const deleteItem = async (id: number) => {
    if (!user) {
      toast.error('You must be logged in to delete items');
      return false;
    }

    try {
      const { error } = await supabase
        .from('items')
        .delete()
        .eq('id', id)
        .eq('owner_id', user.id);

      if (error) {
        console.error('Error deleting item:', error);
        toast.error('Failed to delete item');
        return false;
      }

      toast.success('Item deleted successfully');
      await fetchItems();
      return true;
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to delete item');
      return false;
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchItems(), fetchCategories()]);
      setLoading(false);
    };

    if (user) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [user]);

  return {
    items,
    categories,
    loading,
    fetchItems,
    fetchCategories,
    createItem,
    updateItem,
    deleteItem
  };
};
