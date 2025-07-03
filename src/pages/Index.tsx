
import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { ItemList } from '@/components/ItemList';
import { ItemDetail } from '@/components/ItemDetail';
import { AuthPage } from '@/components/AuthPage';
import { CreateItemModal } from '@/components/CreateItemModal';
import { ProjectModal } from '@/components/ProjectModal';
import { ProjectView } from '@/components/ProjectView';
import { ProjectCard } from '@/components/ProjectCard';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useItems } from '@/hooks/useItems';
import { useProjects } from '@/hooks/useProjects';
import { DatabaseItem } from '@/types/item';
import { supabase } from '@/integrations/supabase/client';

const Index = () => {
  const [selectedItem, setSelectedItem] = useState<DatabaseItem | null>(null);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const { items, loading: itemsLoading, fetchItems } = useItems();
  const { projects, loading: projectsLoading, fetchProjects } = useProjects();
  const { id, type } = useParams();

  // Set up real-time subscription for items
  useEffect(() => {
    if (!user || !fetchItems) return;

    const channel = supabase
      .channel('items-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'items'
        },
        () => {
          // Refresh items when any change occurs
          fetchItems();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchItems]);

  // Show auth page if not authenticated
  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <AuthPage />;
  }

  // Handle project routing
  useEffect(() => {
    if (id && window.location.pathname.includes('/project/')) {
      const project = projects.find(p => p.id === id);
      if (project) {
        setSelectedProject(project);
      }
    } else {
      setSelectedProject(null);
    }
  }, [id, projects]);

  // Filter items based on route
  const getFilteredItems = useCallback(() => {
    let filtered = [...items];

    if (id && !isNaN(Number(id))) {
      // Category filter
      filtered = filtered.filter(item => item.category_id === Number(id));
    } else if (id && window.location.pathname.includes('/project/')) {
      // Project filter
      filtered = filtered.filter(item => item.project_id === id);
    } else if (type) {
      // Type filter
      const typeMap: { [key: string]: string } = {
        command: 'Command',
        config: 'Config',
        link: 'Link',
        credential: 'Credential',
        note: 'Note',
        image: 'Image'
      };
      filtered = filtered.filter(item => item.type === typeMap[type]);
    } else if (window.location.pathname === '/favorites') {
      filtered = filtered.filter(item => item.favorite);
    } else if (window.location.pathname === '/important') {
      filtered = filtered.filter(item => item.important);
    } else if (window.location.pathname === '/secure') {
      filtered = filtered.filter(item => item.secure);
    }

    return filtered;
  }, [items, id, type]);

  const getPageTitle = useCallback(() => {
    if (id && !isNaN(Number(id))) {
      const category = items.find(item => item.category_id === Number(id))?.categories?.name;
      return category ? `${category} Documentation` : 'Category Documentation';
    } else if (type) {
      const typeMap: { [key: string]: string } = {
        command: 'Commands',
        config: 'Configurations',
        link: 'Links',
        credential: 'Credentials',
        note: 'Notes',
        image: 'Images'
      };
      return typeMap[type] || 'Documentation';
    } else if (window.location.pathname === '/favorites') {
      return 'Favorite Items';
    } else if (window.location.pathname === '/important') {
      return 'Important Items';
    } else if (window.location.pathname === '/secure') {
      return 'Secure Items';
    }
    return 'Documentation Portal';
  }, [items, id, type]);

  const handleCreateItemSuccess = useCallback(async () => {
    setShowCreateModal(false);
    await fetchItems(); // Refresh the items list
  }, [fetchItems]);

  const handleCreateProjectSuccess = useCallback(async () => {
    setShowProjectModal(false);
    await fetchProjects(); // Refresh the projects list
  }, [fetchProjects]);

  const handleEditSuccess = useCallback(async () => {
    await fetchItems(); // Refresh the items list
    // Update the selected item if it's currently being viewed
    if (selectedItem) {
      const updatedItem = items.find(item => item.id === selectedItem.id);
      if (updatedItem) {
        setSelectedItem(updatedItem);
      }
    }
  }, [fetchItems, selectedItem, items]);

  const handleDeleteSuccess = useCallback(async () => {
    await fetchItems(); // Refresh the items list
    setSelectedItem(null); // Go back to list view
  }, [fetchItems]);

  // Show project view if a project is selected
  if (selectedProject) {
    return (
      <Layout onItemClick={setSelectedItem} onShowProjectModal={() => setShowProjectModal(true)}>
        <ProjectView 
          project={selectedProject}
          onBack={() => setSelectedProject(null)}
        />
      </Layout>
    );
  }

  if (selectedItem) {
    return (
      <Layout onItemClick={setSelectedItem} onShowProjectModal={() => setShowProjectModal(true)}>
        <ItemDetail 
          item={selectedItem}
          onEdit={handleEditSuccess}
          onDelete={handleDeleteSuccess}
          onBack={() => setSelectedItem(null)}
        />
      </Layout>
    );
  }

  // Show projects view on home page
  if (window.location.pathname === '/') {
    return (
      <Layout onItemClick={setSelectedItem} onShowProjectModal={() => setShowProjectModal(true)}>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">Projects</h1>
              <p className="text-muted-foreground">
                {projectsLoading ? 'Loading...' : `${projects.length} projects found`}
              </p>
            </div>
            <Button onClick={() => setShowProjectModal(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              New Project
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onClick={() => setSelectedProject(project)}
              />
            ))}
          </div>
        </div>

        <ProjectModal
          open={showProjectModal}
          onClose={() => setShowProjectModal(false)}
          onSuccess={handleCreateProjectSuccess}
        />
      </Layout>
    );
  }

  return (
    <Layout onItemClick={setSelectedItem} onShowProjectModal={() => setShowProjectModal(true)}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">{getPageTitle()}</h1>
            <p className="text-muted-foreground">
              {itemsLoading ? 'Loading...' : `${getFilteredItems().length} items found`}
            </p>
          </div>
          <Button onClick={() => setShowCreateModal(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Item
          </Button>
        </div>

        <ItemList
          items={getFilteredItems()}
          title={getPageTitle()}
          onItemClick={setSelectedItem}
          loading={itemsLoading}
        />
      </div>

      <CreateItemModal 
        open={showCreateModal} 
        onClose={() => setShowCreateModal(false)}
        onSuccess={handleCreateItemSuccess}
      />

      <ProjectModal
        open={showProjectModal}
        onClose={() => setShowProjectModal(false)}
        onSuccess={handleCreateProjectSuccess}
      />
    </Layout>
  );
};

export default Index;
