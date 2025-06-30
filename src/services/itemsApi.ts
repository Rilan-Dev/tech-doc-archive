
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { DatabaseItem, DatabaseCategory, CreateItemData } from '@/types/item';

export const fetchItems = async (): Promise<DatabaseItem[]> => {
  try {
    const { data, error } = await supabase
      .from('items')
      .select(`
        *,
        categories (id, name)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching items:', error);
      toast.error('Failed to load items');
      return [];
    }

    // Handle the response without trying to join profiles directly
    const typedItems = (data || []).map(item => ({
      ...item,
      categories: item.categories || null,
      profiles: null // We'll fetch profile info separately if needed
    })) as DatabaseItem[];

    return typedItems;
  } catch (error) {
    console.error('Error:', error);
    toast.error('Failed to load items');
    return [];
  }
};

export const fetchCategories = async (): Promise<DatabaseCategory[]> => {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching categories:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error:', error);
    return [];
  }
};

export const createItem = async (itemData: CreateItemData, userId: string): Promise<DatabaseItem | null> => {
  try {
    const { data, error } = await supabase
      .from('items')
      .insert([{
        ...itemData,
        owner_id: userId,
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
    return data;
  } catch (error) {
    console.error('Error:', error);
    toast.error('Failed to create item');
    return null;
  }
};

export const updateItem = async (id: number, updates: Partial<DatabaseItem>, userId: string): Promise<DatabaseItem | null> => {
  try {
    const { data, error } = await supabase
      .from('items')
      .update(updates)
      .eq('id', id)
      .eq('owner_id', userId)
      .select()
      .single();

    if (error) {
      console.error('Error updating item:', error);
      toast.error('Failed to update item');
      return null;
    }

    toast.success('Item updated successfully');
    return data;
  } catch (error) {
    console.error('Error:', error);
    toast.error('Failed to update item');
    return null;
  }
};

export const deleteItem = async (id: number, userId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', id)
      .eq('owner_id', userId);

    if (error) {
      console.error('Error deleting item:', error);
      toast.error('Failed to delete item');
      return false;
    }

    toast.success('Item deleted successfully');
    return true;
  } catch (error) {
    console.error('Error:', error);
    toast.error('Failed to delete item');
    return false;
  }
};
