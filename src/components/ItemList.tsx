
import React, { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Search, 
  Filter, 
  SortAsc, 
  SortDesc,
  Star,
  AlertTriangle,
  Shield
} from 'lucide-react';
import { ItemCard } from './ItemCard';
import { Item, ItemType, FilterOptions } from '@/lib/types';

interface ItemListProps {
  items: Item[];
  title?: string;
  onItemClick?: (item: Item) => void;
}

export const ItemList: React.FC<ItemListProps> = ({ 
  items, 
  title = "All Items",
  onItemClick 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [typeFilter, setTypeFilter] = useState<ItemType | 'all'>('all');
  const [showFavorites, setShowFavorites] = useState(false);
  const [showImportant, setShowImportant] = useState(false);
  const [showSecure, setShowSecure] = useState(false);

  const filteredAndSortedItems = useMemo(() => {
    let filtered = items.filter(item => {
      // Search filter
      const searchMatch = 
        item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      
      // Type filter
      const typeMatch = typeFilter === 'all' || item.type === typeFilter;
      
      // Quick filters
      const favoriteMatch = !showFavorites || item.favorite;
      const importantMatch = !showImportant || item.important;
      const secureMatch = !showSecure || item.secure;

      return searchMatch && typeMatch && favoriteMatch && importantMatch && secureMatch;
    });

    // Sort by creation date
    filtered.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

    return filtered;
  }, [items, searchQuery, sortOrder, typeFilter, showFavorites, showImportant, showSecure]);

  const activeFiltersCount = [showFavorites, showImportant, showSecure, typeFilter !== 'all'].filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-muted-foreground">
            {filteredAndSortedItems.length} of {items.length} items
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value as ItemType | 'all')}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {Object.values(ItemType).map(type => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            className="gap-2"
          >
            {sortOrder === 'desc' ? <SortDesc className="h-4 w-4" /> : <SortAsc className="h-4 w-4" />}
            Date
          </Button>
        </div>

        {/* Quick Filter Toggles */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Quick filters:</span>
          
          <Button
            variant={showFavorites ? "default" : "outline"}
            size="sm"
            onClick={() => setShowFavorites(!showFavorites)}
            className="gap-1"
          >
            <Star className="h-3 w-3" />
            Favorites
          </Button>
          
          <Button
            variant={showImportant ? "default" : "outline"}
            size="sm"
            onClick={() => setShowImportant(!showImportant)}
            className="gap-1"
          >
            <AlertTriangle className="h-3 w-3" />
            Important
          </Button>
          
          <Button
            variant={showSecure ? "default" : "outline"}
            size="sm"
            onClick={() => setShowSecure(!showSecure)}
            className="gap-1"
          >
            <Shield className="h-3 w-3" />
            Secure
          </Button>

          {activeFiltersCount > 0 && (
            <Badge variant="secondary" className="ml-2">
              <Filter className="h-3 w-3 mr-1" />
              {activeFiltersCount} filter{activeFiltersCount !== 1 ? 's' : ''} active
            </Badge>
          )}
        </div>
      </div>

      {/* Results */}
      {filteredAndSortedItems.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-muted-foreground">
            {searchQuery || activeFiltersCount > 0 
              ? "No items match your search criteria"
              : "No items found"
            }
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onClick={() => onItemClick?.(item)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
