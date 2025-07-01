
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { useItems } from '@/hooks/useItems';
import { DatabaseItem, DatabaseCategory } from '@/types/item';

interface EditItemModalProps {
  item: DatabaseItem;
  open: boolean;
  onClose: () => void;
  onSave?: () => void;
}

export const EditItemModal: React.FC<EditItemModalProps> = ({
  item,
  open,
  onClose,
  onSave
}) => {
  const [content, setContent] = useState(item.content);
  const [type, setType] = useState(item.type);
  const [categoryId, setCategoryId] = useState<number | undefined>(item.category_id || undefined);
  const [tags, setTags] = useState<string[]>(item.tags || []);
  const [newTag, setNewTag] = useState('');
  const [favorite, setFavorite] = useState(item.favorite || false);
  const [important, setImportant] = useState(item.important || false);
  const [secure, setSecure] = useState(item.secure || false);
  const [loading, setLoading] = useState(false);

  const { updateItem, categories } = useItems();

  useEffect(() => {
    if (open) {
      setContent(item.content);
      setType(item.type);
      setCategoryId(item.category_id || undefined);
      setTags(item.tags || []);
      setFavorite(item.favorite || false);
      setImportant(item.important || false);
      setSecure(item.secure || false);
    }
  }, [item, open]);

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim()) {
      toast.error('Content is required');
      return;
    }

    setLoading(true);

    const result = await updateItem(item.id, {
      content: content.trim(),
      type,
      category_id: categoryId,
      tags,
      favorite,
      important,
      secure
    });

    setLoading(false);

    if (result) {
      toast.success('Item updated successfully');
      onSave?.();
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Item</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select value={type} onValueChange={(value: any) => setType(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Command">Command</SelectItem>
                <SelectItem value="Config">Config</SelectItem>
                <SelectItem value="Link">Link</SelectItem>
                <SelectItem value="Credential">Credential</SelectItem>
                <SelectItem value="Note">Note</SelectItem>
                <SelectItem value="Image">Image</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category (Optional)</Label>
            <Select value={categoryId?.toString() || ''} onValueChange={(value) => setCategoryId(value ? parseInt(value) : undefined)}>
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">No Category</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Enter your content here..."
              className="min-h-32"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Tags</Label>
            <div className="flex gap-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Add a tag"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
              />
              <Button type="button" onClick={handleAddTag} variant="outline">
                Add
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="favorite"
                checked={favorite}
                onCheckedChange={setFavorite}
              />
              <Label htmlFor="favorite">Favorite</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="important"
                checked={important}
                onCheckedChange={setImportant}
              />
              <Label htmlFor="important">Important</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="secure"
                checked={secure}
                onCheckedChange={setSecure}
              />
              <Label htmlFor="secure">Secure</Label>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
