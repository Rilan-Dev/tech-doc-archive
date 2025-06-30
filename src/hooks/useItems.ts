
import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { toast } from 'sonner';
import { DatabaseItem, DatabaseCategory, CreateItemData } from '@/types/item';
import * as itemsApi from '@/services/itemsApi';

export const useItems = () => {
  const [items, setItems] = useState<DatabaseItem[]>([]);
  const [categories, setCategories] = useState<DatabaseCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchItemsData = async () => {
    const fetchedItems = await itemsApi.fetchItems();
    setItems(fetchedItems);
  };

  const fetchCategoriesData = async () => {
    const fetchedCategories = await itemsApi.fetchCategories();
    setCategories(fetchedCategories);
  };

  const createItem = async (itemData: CreateItemData) => {
    if (!user) {
      toast.error('You must be logged in to create items');
      return null;
    }

    const result = await itemsApi.createItem(itemData, user.id);
    if (result) {
      await fetchItemsData();
    }
    return result;
  };

  const updateItem = async (id: number, updates: Partial<DatabaseItem>) => {
    if (!user) {
      toast.error('You must be logged in to update items');
      return null;
    }

    const result = await itemsApi.updateItem(id, updates, user.id);
    if (result) {
      await fetchItemsData();
    }
    return result;
  };

  const deleteItem = async (id: number) => {
    if (!user) {
      toast.error('You must be logged in to delete items');
      return false;
    }

    const success = await itemsApi.deleteItem(id, user.id);
    if (success) {
      await fetchItemsData();
    }
    return success;
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchItemsData(), fetchCategoriesData()]);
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
    fetchItems: fetchItemsData,
    fetchCategories: fetchCategoriesData,
    createItem,
    updateItem,
    deleteItem
  };
};
