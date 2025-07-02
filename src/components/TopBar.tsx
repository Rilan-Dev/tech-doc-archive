
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Search, 
  User, 
  Settings, 
  Moon, 
  Sun, 
  Shield,
  Upload,
  Plus,
  LogOut,
  Folder
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useAuth } from '@/hooks/useAuth';
import { CreateItemModal } from './CreateItemModal';
import { UploadModal } from './UploadModal';
import { VaultModal } from './VaultModal';
import { SettingsModal } from './SettingsModal';

interface TopBarProps {
  onItemClick?: (item: any) => void;
  onShowProjectModal?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onItemClick, onShowProjectModal }) => {
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showVaultModal, setShowVaultModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  
  const { user, signOut, profile } = useAuth();

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleSignOut = async () => {
    await signOut();
  };

  const getUserInitials = () => {
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  const getUserRole = () => {
    if (profile?.role === 'ADMIN') {
      return 'Administrator';
    }
    return 'User';
  };

  return (
    <>
      <header className="h-16 border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="flex items-center justify-between h-full px-6">
          <div className="flex items-center gap-4">
            <SidebarTrigger />
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                TechDocs
              </h1>
              <Badge variant="secondary" className="text-xs">Portal</Badge>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-1 max-w-md mx-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search documentation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-background/50 border-muted"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleDarkMode}
              className="h-9 w-9"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2"
              onClick={onShowProjectModal}
            >
              <Folder className="h-4 w-4" />
              New Project
            </Button>

            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2"
              onClick={() => setShowCreateModal(true)}
            >
              <Plus className="h-4 w-4" />
              New Item
            </Button>

            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2"
              onClick={() => setShowUploadModal(true)}
            >
              <Upload className="h-4 w-4" />
              Upload
            </Button>

            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2"
              onClick={() => setShowVaultModal(true)}
            >
              <Shield className="h-4 w-4" />
              Vault
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {user?.email || 'Unknown User'}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {getUserRole()}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setShowSettingsModal(true)}>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowVaultModal(true)}>
                  <Shield className="mr-2 h-4 w-4" />
                  Secure Vault
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  className="text-destructive"
                  onClick={handleSignOut}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <CreateItemModal 
        open={showCreateModal} 
        onClose={() => setShowCreateModal(false)} 
      />
      
      <UploadModal 
        open={showUploadModal} 
        onClose={() => setShowUploadModal(false)} 
      />
      
      <VaultModal 
        open={showVaultModal} 
        onClose={() => setShowVaultModal(false)}
        onItemClick={onItemClick}
      />
      
      <SettingsModal 
        open={showSettingsModal} 
        onClose={() => setShowSettingsModal(false)} 
      />
    </>
  );
};
