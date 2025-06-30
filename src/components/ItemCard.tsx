
import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Star, 
  AlertTriangle, 
  Shield, 
  Copy, 
  ExternalLink,
  Calendar,
  User,
  Terminal,
  Settings,
  Link as LinkIcon,
  Key,
  FileText,
  Image
} from 'lucide-react';
import { Item, ItemType } from '@/lib/types';
import { toast } from 'sonner';

interface ItemCardProps {
  item: Item;
  onClick?: () => void;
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

export const ItemCard: React.FC<ItemCardProps> = ({ item, onClick }) => {
  const Icon = typeIcons[item.type];
  
  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(item.content);
    toast.success('Content copied to clipboard');
  };

  const getPreviewContent = (content: string, maxLength: number = 200) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Card 
      className="doc-card cursor-pointer hover:scale-[1.02] transition-all duration-200 animate-fade-in"
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Badge className={typeColors[item.type]}>
              <Icon className="h-3 w-3 mr-1" />
              {item.type}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {item.category.name}
            </Badge>
          </div>
          <div className="flex items-center gap-1">
            {item.favorite && <Star className="h-4 w-4 text-yellow-500 fill-current" />}
            {item.important && <AlertTriangle className="h-4 w-4 text-orange-500 fill-current" />}
            {item.secure && <Shield className="h-4 w-4 text-red-500 fill-current" />}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-3">
          <div className="code-block text-sm leading-relaxed">
            <pre className="whitespace-pre-wrap font-mono">
              {getPreviewContent(item.content)}
            </pre>
          </div>

          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {item.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              {formatDate(item.createdAt)}
              <User className="h-3 w-3 ml-2" />
              {item.owner.email}
            </div>
            
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="h-7 w-7 p-0"
              >
                <Copy className="h-3 w-3" />
              </Button>
              {item.type === ItemType.Link && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Extract URLs from content and open first one
                    const urlMatch = item.content.match(/https?:\/\/[^\s\)]+/);
                    if (urlMatch) {
                      window.open(urlMatch[0], '_blank');
                    }
                  }}
                  className="h-7 w-7 p-0"
                >
                  <ExternalLink className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
