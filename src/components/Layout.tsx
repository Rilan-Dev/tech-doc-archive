
import React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface LayoutProps {
  children: React.ReactNode;
  onItemClick?: (item: any) => void;
  onShowProjectModal?: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, onItemClick, onShowProjectModal }) => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <TopBar onItemClick={onItemClick} onShowProjectModal={onShowProjectModal} />
          <main className="flex-1 p-6 bg-background">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};
