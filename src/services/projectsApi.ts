import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { 
  DatabaseProject, 
  DatabaseProjectFile, 
  DatabaseProjectVersion,
  CreateProjectData,
  CreateProjectFileData,
  CreateProjectVersionData 
} from '@/types/project';

export const fetchProjects = async (): Promise<DatabaseProject[]> => {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching projects:', error);
      toast.error('Failed to load projects');
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error:', error);
    toast.error('Failed to load projects');
    return [];
  }
};

export const createProject = async (projectData: CreateProjectData, userId: string): Promise<DatabaseProject | null> => {
  try {
    const { data, error } = await supabase
      .from('projects')
      .insert([{
        ...projectData,
        owner_id: userId
      }])
      .select()
      .single();

    if (error) {
      console.error('Error creating project:', error);
      toast.error('Failed to create project');
      return null;
    }

    toast.success('Project created successfully');
    return data;
  } catch (error) {
    console.error('Error:', error);
    toast.error('Failed to create project');
    return null;
  }
};

export const updateProject = async (id: string, updates: Partial<DatabaseProject>, userId: string): Promise<DatabaseProject | null> => {
  try {
    const { data, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', id)
      .eq('owner_id', userId)
      .select()
      .single();

    if (error) {
      console.error('Error updating project:', error);
      toast.error('Failed to update project');
      return null;
    }

    toast.success('Project updated successfully');
    return data;
  } catch (error) {
    console.error('Error:', error);
    toast.error('Failed to update project');
    return null;
  }
};

export const deleteProject = async (id: string, userId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id)
      .eq('owner_id', userId);

    if (error) {
      console.error('Error deleting project:', error);
      toast.error('Failed to delete project');
      return false;
    }

    toast.success('Project deleted successfully');
    return true;
  } catch (error) {
    console.error('Error:', error);
    toast.error('Failed to delete project');
    return false;
  }
};

export const fetchProjectFiles = async (projectId: string): Promise<DatabaseProjectFile[]> => {
  try {
    const { data, error } = await supabase
      .from('project_files')
      .select('*')
      .eq('project_id', projectId)
      .order('file_path');

    if (error) {
      console.error('Error fetching project files:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error:', error);
    return [];
  }
};

export const createProjectFile = async (fileData: CreateProjectFileData): Promise<DatabaseProjectFile | null> => {
  try {
    const { data, error } = await supabase
      .from('project_files')
      .insert([fileData])
      .select()
      .single();

    if (error) {
      console.error('Error creating project file:', error);
      toast.error('Failed to create file');
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error:', error);
    toast.error('Failed to create file');
    return null;
  }
};

export const fetchProjectVersions = async (projectId: string): Promise<DatabaseProjectVersion[]> => {
  try {
    const { data, error } = await supabase
      .from('project_versions')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching project versions:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error:', error);
    return [];
  }
};

export const createProjectVersion = async (versionData: CreateProjectVersionData, userId: string): Promise<DatabaseProjectVersion | null> => {
  try {
    const { data, error } = await supabase
      .from('project_versions')
      .insert([{
        ...versionData,
        created_by: userId
      }])
      .select()
      .single();

    if (error) {
      console.error('Error creating project version:', error);
      toast.error('Failed to create version');
      return null;
    }

    toast.success('Version created successfully');
    return data;
  } catch (error) {
    console.error('Error:', error);
    toast.error('Failed to create version');
    return null;
  }
};