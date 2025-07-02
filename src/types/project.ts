export interface DatabaseProject {
  id: string;
  name: string;
  description: string | null;
  owner_id: string;
  created_at: string;
  updated_at: string;
  github_repo_url: string | null;
  github_branch: string;
  is_public: boolean;
}

export interface DatabaseProjectFile {
  id: string;
  project_id: string;
  file_path: string;
  content: string;
  file_type: string | null;
  size_bytes: number | null;
  created_at: string;
  updated_at: string;
}

export interface DatabaseProjectVersion {
  id: string;
  project_id: string;
  version_name: string;
  description: string | null;
  commit_hash: string | null;
  created_at: string;
  created_by: string;
}

export interface CreateProjectData {
  name: string;
  description?: string;
  github_repo_url?: string;
  github_branch?: string;
  is_public?: boolean;
}

export interface CreateProjectFileData {
  project_id: string;
  file_path: string;
  content: string;
  file_type?: string;
  size_bytes?: number;
}

export interface CreateProjectVersionData {
  project_id: string;
  version_name: string;
  description?: string;
  commit_hash?: string;
}