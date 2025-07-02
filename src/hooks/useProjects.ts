import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { toast } from 'sonner';
import { 
  DatabaseProject, 
  DatabaseProjectFile, 
  DatabaseProjectVersion,
  CreateProjectData,
  CreateProjectFileData,
  CreateProjectVersionData 
} from '@/types/project';
import * as projectsApi from '@/services/projectsApi';

export const useProjects = () => {
  const [projects, setProjects] = useState<DatabaseProject[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchProjectsData = async () => {
    const fetchedProjects = await projectsApi.fetchProjects();
    setProjects(fetchedProjects);
  };

  const createProject = async (projectData: CreateProjectData) => {
    if (!user) {
      toast.error('You must be logged in to create projects');
      return null;
    }

    const result = await projectsApi.createProject(projectData, user.id);
    if (result) {
      await fetchProjectsData();
    }
    return result;
  };

  const updateProject = async (id: string, updates: Partial<DatabaseProject>) => {
    if (!user) {
      toast.error('You must be logged in to update projects');
      return null;
    }

    const result = await projectsApi.updateProject(id, updates, user.id);
    if (result) {
      await fetchProjectsData();
    }
    return result;
  };

  const deleteProject = async (id: string) => {
    if (!user) {
      toast.error('You must be logged in to delete projects');
      return false;
    }

    const success = await projectsApi.deleteProject(id, user.id);
    if (success) {
      await fetchProjectsData();
    }
    return success;
  };

  const fetchProjectFiles = async (projectId: string) => {
    return await projectsApi.fetchProjectFiles(projectId);
  };

  const createProjectFile = async (fileData: CreateProjectFileData) => {
    return await projectsApi.createProjectFile(fileData);
  };

  const fetchProjectVersions = async (projectId: string) => {
    return await projectsApi.fetchProjectVersions(projectId);
  };

  const createProjectVersion = async (versionData: CreateProjectVersionData) => {
    if (!user) {
      toast.error('You must be logged in to create versions');
      return null;
    }

    return await projectsApi.createProjectVersion(versionData, user.id);
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await fetchProjectsData();
      setLoading(false);
    };

    if (user) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [user]);

  return {
    projects,
    loading,
    fetchProjects: fetchProjectsData,
    createProject,
    updateProject,
    deleteProject,
    fetchProjectFiles,
    createProjectFile,
    fetchProjectVersions,
    createProjectVersion
  };
};