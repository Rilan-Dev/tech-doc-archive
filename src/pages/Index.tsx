
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { ItemList } from '@/components/ItemList';
import { ItemDetail } from '@/components/ItemDetail';
import { AuthPage } from '@/components/AuthPage';
import { CreateItemModal } from '@/components/CreateItemModal';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useItems } from '@/hooks/useItems';
import { DatabaseItem } from '@/types/item';
import { supabase } from '@/integrations/supabase/client';

const Index = () => {
  const [selectedItem, setSelectedItem] = useState<DatabaseItem | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const { items, loading: itemsLoading, fetchItems } = useItems();
  const { id, type } = useParams();

  // Set up real-time subscription for items
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('items-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'items'
        },
        () => {
          // Refresh items when any change occurs
          fetchItems();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchItems]);

  // Show auth page if not authenticated
  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <AuthPage />;
  }

  // Filter items based on route
  const getFilteredItems = () => {
    let filtered = [...items];

    if (id && !isNaN(Number(id))) {
      // Category filter
      filtered = filtered.filter(item => item.category_id === Number(id));
    } else if (type) {
      // Type filter
      const typeMap: { [key: string]: string } = {
        command: 'Command',
        config: 'Config',
        link: 'Link',
        credential: 'Credential',
        note: 'Note',
        image: 'Image'
      };
      filtered = filtered.filter(item => item.type === typeMap[type]);
    } else if (window.location.pathname === '/favorites') {
      filtered = filtered.filter(item => item.favorite);
    } else if (window.location.pathname === '/important') {
      filtered = filtered.filter(item => item.important);
    } else if (window.location.pathname === '/secure') {
      filtered = filtered.filter(item => item.secure);
    }

    return filtered;
  };

  const getPageTitle = () => {
    if (id && !isNaN(Number(id))) {
      const category = items.find(item => item.category_id === Number(id))?.categories?.name;
      return category ? `${category} Documentation` : 'Category Documentation';
    } else if (type) {
      const typeMap: { [key: string]: string } = {
        command: 'Commands',
        config: 'Configurations',
        link: 'Links',
        credential: 'Credentials',
        note: 'Notes',
        image: 'Images'
      };
      return typeMap[type] || 'Documentation';
    } else if (window.location.pathname === '/favorites') {
      return 'Favorite Items';
    } else if (window.location.pathname === '/important') {
      return 'Important Items';
    } else if (window.location.pathname === '/secure') {
      return 'Secure Items';
    }
    return 'Documentation Portal';
  };

  const handleCreateItemSuccess = async () => {
    setShowCreateModal(false);
    await fetchItems(); // Refresh the items list
  };

  const handleEditSuccess = async () => {
    await fetchItems(); // Refresh the items list
    // Update the selected item if it's currently being viewed
    if (selectedItem) {
      const updatedItem = items.find(item => item.id === selectedItem.id);
      if (updatedItem) {
        setSelectedItem(updatedItem);
      }
    }
  };

  const handleDeleteSuccess = async () => {
    await fetchItems(); // Refresh the items list
    setSelectedItem(null); // Go back to list view
  };

  if (selectedItem) {
    return (
      <Layout onItemClick={setSelectedItem}>
        <ItemDetail 
          item={selectedItem}
          onEdit={handleEditSuccess}
          onDelete={handleDeleteSuccess}
          onBack={() => setSelectedItem(null)}
        />
      </Layout>
    );
  }

  return (
    <Layout onItemClick={setSelectedItem}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">{getPageTitle()}</h1>
            <p className="text-muted-foreground">
              {itemsLoading ? 'Loading...' : `${getFilteredItems().length} items found`}
            </p>
          </div>
          <Button onClick={() => setShowCreateModal(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Item
          </Button>
        </div>

        <ItemList
          items={getFilteredItems()}
          title={getPageTitle()}
          onItemClick={setSelectedItem}
          loading={itemsLoading}
        />
      </div>

      <CreateItemModal 
        open={showCreateModal} 
        onClose={() => setShowCreateModal(false)}
        onSuccess={handleCreateItemSuccess}
      />
    </Layout>
  );
};

export default Index;
