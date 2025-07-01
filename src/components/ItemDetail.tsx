import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Star, 
  AlertTriangle, 
  Shield, 
  Copy, 
  ExternalLink,
  Calendar,
  User,
  History,
  Edit,
  Trash2,
  Terminal,
  Settings,
  Link as LinkIcon,
  Key,
  FileText,
  Image,
  ArrowLeft
} from 'lucide-react';
import { toast } from 'sonner';
import { CodeBlock } from './CodeBlock';
import { EditItemModal } from './EditItemModal';
import { DatabaseItem } from '@/types/item';
import { useItems } from '@/hooks/useItems';

interface ItemDetailProps {
  item: DatabaseItem;
  onEdit?: () => void;
  onDelete?: () => void;
  onBack?: () => void;
}

const typeIcons = {
  Command: Terminal,
  Config: Settings,
  Link: LinkIcon,
  Credential: Key,
  Note: FileText,
  Image: Image,
};

const typeColors = {
  Command: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  Config: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  Link: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  Credential: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  Note: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  Image: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
};

export const ItemDetail: React.FC<ItemDetailProps> = ({ item, onEdit, onDelete, onBack }) => {
  const [showHistory, setShowHistory] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const { updateItem, deleteItem, fetchItems } = useItems();
  const Icon = typeIcons[item.type];

  const handleCopy = () => {
    navigator.clipboard.writeText(item.content);
    toast.success('Content copied to clipboard');
  };

  const handleToggleFavorite = async () => {
    const result = await updateItem(item.id, { favorite: !item.favorite });
    if (result) {
      toast.success(item.favorite ? 'Removed from favorites' : 'Added to favorites');
      // Refresh the items list to show updated state
      await fetchItems();
    }
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this item?')) {
      const success = await deleteItem(item.id);
      if (success) {
        onDelete?.();
      }
    }
  };

  const handleEditSave = async () => {
    // Refresh the items list after edit
    await fetchItems();
    setShowEditModal(false);
  };

  const extractUrls = (content: string) => {
    const urlRegex = /https?:\/\/[^\s\)]+/g;
    return content.match(urlRegex) || [];
  };

  const shouldShowCodeBlock = (content: string) => {
    return content.includes('\n') || content.length > 100 || 
           content.includes('function') || content.includes('SELECT') || 
           content.includes('#!/') || content.includes('curl ');
  };

  const renderContent = () => {
    const content = item.content;
    
    if (item.type === 'Link') {
      const urls = extractUrls(content);
      
      return (
        <div className="space-y-4">
          {shouldShowCodeBlock(content) ? (
            <CodeBlock code={content} />
          ) : (
            <div className="code-block">
              <pre className="whitespace-pre-wrap font-mono text-sm">{content}</pre>
            </div>
          )}
          {urls.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Quick Links:</h4>
              {urls.map((url, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => window.open(url, '_blank')}
                >
                  <ExternalLink className="h-3 w-3" />
                  Open Link
                </Button>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (shouldShowCodeBlock(content)) {
      return <CodeBlock code={content} />;
    }

    return (
      <div className="code-block">
        <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed">
          {content}
        </pre>
      </div>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onBack} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to List
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Badge className={typeColors[item.type]}>
                    <Icon className="h-3 w-3 mr-1" />
                    {item.type}
                  </Badge>
                  {item.categories && (
                    <Badge variant="outline">{item.categories.name}</Badge>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  {item.favorite && (
                    <Badge variant="secondary" className="gap-1">
                      <Star className="h-3 w-3 text-yellow-500 fill-current" />
                      Favorite
                    </Badge>
                  )}
                  {item.important && (
                    <Badge variant="secondary" className="gap-1">
                      <AlertTriangle className="h-3 w-3 text-orange-500 fill-current" />
                      Important
                    </Badge>
                  )}
                  {item.secure && (
                    <Badge variant="secondary" className="gap-1">
                      <Shield className="h-3 w-3 text-red-500 fill-current" />
                      Secure
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleToggleFavorite}
                  className={item.favorite ? 'text-yellow-500' : ''}
                >
                  <Star className={`h-4 w-4 ${item.favorite ? 'fill-current' : ''}`} />
                </Button>
                <Button variant="outline" size="sm" onClick={handleCopy} className="gap-2">
                  <Copy className="h-3 w-3" />
                  Copy
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setShowEditModal(true)} 
                  className="gap-2"
                >
                  <Edit className="h-3 w-3" />
                  Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => setShowHistory(!showHistory)} className="gap-2">
                  <History className="h-3 w-3" />
                  History
                </Button>
                <Button variant="outline" size="sm" onClick={handleDelete} className="gap-2 text-destructive">
                  <Trash2 className="h-3 w-3" />
                  Delete
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {renderContent()}

            {item.tags.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Tags:</h4>
                <div className="flex flex-wrap gap-1">
                  {item.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Created: {formatDate(item.created_at)}
                </div>
                <div className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  {item.profiles?.email || 'Unknown'}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {showHistory && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Version History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">Current</Badge>
                    <span className="text-sm">Latest version</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatDate(item.created_at)}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground text-center py-4">
                  No previous versions available
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <EditItemModal
        item={item}
        open={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSave={handleEditSave}
      />
    </>
  );
};
