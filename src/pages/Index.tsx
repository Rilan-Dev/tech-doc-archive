
import React, { useState } from 'react';
import { Layout } from '@/components/Layout';
import { ItemList } from '@/components/ItemList';
import { ItemDetail } from '@/components/ItemDetail';
import { mockItems } from '@/lib/mockData';
import { Item } from '@/lib/types';

const Index = () => {
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  if (selectedItem) {
    return (
      <Layout>
        <ItemDetail 
          item={selectedItem}
          onEdit={() => console.log('Edit item:', selectedItem.id)}
          onDelete={() => {
            console.log('Delete item:', selectedItem.id);
            setSelectedItem(null);
          }}
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <ItemList
        items={mockItems}
        title="Documentation Portal"
        onItemClick={setSelectedItem}
      />
    </Layout>
  );
};

export default Index;
