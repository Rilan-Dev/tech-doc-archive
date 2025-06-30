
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
  Image
} from 'lucide-react';
import { Item, ItemType } from '@/lib/types';
import { toast } from 'sonner';

interface ItemDetailProps {
  item: Item;
  onEdit?: () => void;
  onDelete?: () => void;
}

const typeIcons = {
  [ItemType.Command]: Terminal,
  [ItemType.Config]: Settings,
  [ItemType.Link]: LinkIcon,
  [ItemType.Credential]: Key,
  [ItemType.Note]: FileText,
  [ItemType.Image]: Image,
};

const typeColors = {
  [ItemType.Command]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  [ItemType.Config]: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  [ItemType.Link]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  [ItemType.Credential]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  [ItemType.Note]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  [ItemType.Image]: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
};

export const ItemDetail: React.FC<ItemDetailProps> = ({ item, onEdit, onDelete }) => {
  const [showHistory, setShowHistory] = useState(false);
  const Icon = typeIcons[item.type];

  const handleCopy = () => {
    navigator.clipboard.writeText(item.content);
    toast.success('Content copied to clipboard');
  };

  const handleToggleFavorite = () => {
    toast.success(item.favorite ? 'Removed from favorites' : 'Added to favorites');
  };

  const extractUrls = (content: string) => {
    const urlRegex = /https?:\/\/[^\s\)]+/g;
    return content.match(urlRegex) || [];
  };

  const renderContent = () => {
    const content = item.content;
    
    if (item.type === ItemType.Link) {
      const urls = extractUrls(content);
      
      return (
        <div className="space-y-4">
          <div className="code-block">
            <pre className="whitespace-pre-wrap font-mono text-sm">{content}</pre>
          </div>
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
    <div className="space-y-6 animate-fade-in">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge className={typeColors[item.type]}>
                  <Icon className="h-3 w-3 mr-1" />
                  {item.type}
                </Badge>
                <Badge variant="outline">{item.category.name}</Badge>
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
              <Button variant="outline" size="sm" onClick={onEdit} className="gap-2">
                <Edit className="h-3 w-3" />
                Edit
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowHistory(!showHistory)} className="gap-2">
                <History className="h-3 w-3" />
                History
              </Button>
              <Button variant="outline" size="sm" onClick={onDelete} className="gap-2 text-destructive">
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
                Created: {formatDate(item.createdAt)}
              </div>
              <div className="flex items-center gap-1">
                <User className="h-3 w-3" />
                {item.owner.email}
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
                  {formatDate(item.createdAt)}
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
  );
};
