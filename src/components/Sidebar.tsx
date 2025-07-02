import React, { useEffect, useState } from 'react';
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
  Shield,
  LogOut,
  Folder
} from 'lucide-react';
import { useItems } from '@/hooks/useItems';
import { useProjects } from '@/hooks/useProjects';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';

const typeIcons = {
  Command: Terminal,
  Config: Settings,
  Link: LinkIcon,
  Credential: Key,
  Note: FileText,
  Image: Image,
};

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const { items, categories } = useItems();
  const { projects } = useProjects();
  const { signOut } = useAuth();
  
  const isActive = (path: string) => location.pathname === path;

  // Calculate counts
  const favoriteCount = items.filter(item => item.favorite).length;
  const importantCount = items.filter(item => item.important).length;
  const secureCount = items.filter(item => item.secure).length;

  const quickFilters = [
    { name: 'Favorites', icon: Star, path: '/favorites', count: favoriteCount },
    { name: 'Important', icon: AlertTriangle, path: '/important', count: importantCount },
    { name: 'Secure', icon: Shield, path: '/secure', count: secureCount },
  ];

  const getCategoryCount = (categoryId: number) => {
    return items.filter(item => item.category_id === categoryId).length;
  };

  const getTypeCount = (type: string) => {
    return items.filter(item => item.type === type).length;
  };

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
            Projects
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {projects.map((project) => (
                <SidebarMenuItem key={project.id}>
                  <SidebarMenuButton asChild>
                    <Link 
                      to={`/project/${project.id}`}
                      className={`flex items-center justify-between p-2 rounded-lg transition-colors ${
                        isActive(`/project/${project.id}`) 
                          ? 'bg-primary/10 text-primary border border-primary/20' 
                          : 'hover:bg-muted/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Folder className="h-4 w-4" />
                        <span className="text-sm">{project.name}</span>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {items.filter(item => item.project_id === project.id).length}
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
            Categories
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {categories.map((category) => (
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
                        {getCategoryCount(category.id)}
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
              {Object.entries(typeIcons).map(([type, Icon]) => (
                <SidebarMenuItem key={type}>
                  <SidebarMenuButton asChild>
                    <Link 
                      to={`/type/${type.toLowerCase()}`}
                      className={`flex items-center justify-between p-2 rounded-lg transition-colors ${
                        isActive(`/type/${type.toLowerCase()}`) 
                          ? 'bg-primary/10 text-primary border border-primary/20' 
                          : 'hover:bg-muted/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4" />
                        <span className="text-sm">{type}</span>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {getTypeCount(type)}
                      </Badge>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-auto pt-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={signOut}
            className="w-full gap-2"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </SidebarContent>
    </SidebarBase>
  );
};
