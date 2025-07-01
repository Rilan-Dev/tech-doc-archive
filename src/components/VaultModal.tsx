
import React, { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Search, Lock, Eye, EyeOff } from 'lucide-react';
import { useItems } from '@/hooks/useItems';
import { ItemCard } from './ItemCard';
import { DatabaseItem } from '@/types/item';

interface VaultModalProps {
  open: boolean;
  onClose: () => void;
  onItemClick?: (item: DatabaseItem) => void;
}

export const VaultModal: React.FC<VaultModalProps> = ({ open, onClose, onItemClick }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showContent, setShowContent] = useState<{ [key: number]: boolean }>({});
  const { items, loading } = useItems();

  const secureItems = useMemo(() => {
    return items.filter(item => item.secure);
  }, [items]);

  const filteredItems = useMemo(() => {
    if (!searchQuery) return secureItems;
    
    return secureItems.filter(item =>
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [secureItems, searchQuery]);

  const toggleContentVisibility = (itemId: number) => {
    setShowContent(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-red-500" />
            Secure Vault
            <Badge variant="secondary" className="ml-2">
              {secureItems.length} items
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 flex flex-col space-y-4 overflow-hidden">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search secure items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-muted-foreground">Loading secure items...</div>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Lock className="h-16 w-16 text-muted-foreground/50 mb-4" />
                <div className="text-muted-foreground">
                  {secureItems.length === 0 
                    ? "No secure items found. Mark items as secure to add them to your vault."
                    : "No items match your search criteria"
                  }
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredItems.map((item) => (
                  <div key={item.id} className="relative">
                    <ItemCard
                      item={{
                        ...item,
                        content: showContent[item.id] ? item.content : '••••••••••••••••••••'
                      }}
                      onClick={() => onItemClick?.(item)}
                      className="border-red-200 dark:border-red-800"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2 h-8 w-8 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleContentVisibility(item.id);
                      }}
                    >
                      {showContent[item.id] ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Close Vault
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
