
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sidebar as SidebarBase,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Terminal, 
  Settings, 
  Link as LinkIcon, 
  Key, 
  Image,
  Star,
  AlertTriangle,
  Shield
} from 'lucide-react';
import { mockCategories } from '@/lib/mockData';
import { ItemType } from '@/lib/types';

const typeIcons = {
  [ItemType.Command]: Terminal,
  [ItemType.Config]: Settings,
  [ItemType.Link]: LinkIcon,
  [ItemType.Credential]: Key,
  [ItemType.Note]: FileText,
  [ItemType.Image]: Image,
};

const quickFilters = [
  { name: 'Favorites', icon: Star, path: '/favorites', count: 3 },
  { name: 'Important', icon: AlertTriangle, path: '/important', count: 5 },
  { name: 'Secure', icon: Shield, path: '/secure', count: 2 },
];

export const Sidebar: React.FC = () => {
  const location = useLocation();
  
  const isActive = (path: string) => location.pathname === path;

  return (
    <SidebarBase className="doc-sidebar w-64">
      <SidebarContent className="p-4">
        <SidebarGroup>
          <SidebarGroupLabel className="text-sm font-semibold text-muted-foreground mb-3">
            Quick Filters
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {quickFilters.map((filter) => {
                const Icon = filter.icon;
                return (
                  <SidebarMenuItem key={filter.name}>
                    <SidebarMenuButton asChild>
                      <Link 
                        to={filter.path}
                        className={`flex items-center justify-between p-2 rounded-lg transition-colors ${
                          isActive(filter.path) 
                            ? 'bg-primary/10 text-primary border border-primary/20' 
                            : 'hover:bg-muted/50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="h-4 w-4" />
                          <span className="text-sm">{filter.name}</span>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {filter.count}
                        </Badge>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-6">
          <SidebarGroupLabel className="text-sm font-semibold text-muted-foreground mb-3">
            Categories
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mockCategories.map((category) => (
                <SidebarMenuItem key={category.id}>
                  <SidebarMenuButton asChild>
                    <Link 
                      to={`/category/${category.id}`}
                      className={`flex items-center justify-between p-2 rounded-lg transition-colors ${
                        isActive(`/category/${category.id}`) 
                          ? 'bg-primary/10 text-primary border border-primary/20' 
                          : 'hover:bg-muted/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-4 w-4" />
                        <span className="text-sm">{category.name}</span>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {category.itemCount}
                      </Badge>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-6">
          <SidebarGroupLabel className="text-sm font-semibold text-muted-foreground mb-3">
            Item Types
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {Object.values(ItemType).map((type) => {
                const Icon = typeIcons[type];
                return (
                  <SidebarMenuItem key={type}>
                    <SidebarMenuButton asChild>
                      <Link 
                        to={`/type/${type.toLowerCase()}`}
                        className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
                          isActive(`/type/${type.toLowerCase()}`) 
                            ? 'bg-primary/10 text-primary border border-primary/20' 
                            : 'hover:bg-muted/50'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="text-sm">{type}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </SidebarBase>
  );
};
