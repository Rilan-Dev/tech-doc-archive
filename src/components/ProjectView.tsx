import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft, 
  Plus, 
  Upload, 
  Github, 
  FileText, 
  Code,
  History,
  Settings
} from 'lucide-react';
import { DatabaseProject } from '@/types/project';
import { useProjects } from '@/hooks/useProjects';
import { useItems } from '@/hooks/useItems';
import { ItemList } from './ItemList';
import { CreateItemModal } from './CreateItemModal';
import { CodeBlock } from './CodeBlock';

interface ProjectViewProps {
  project: DatabaseProject;
  onBack: () => void;
}

export const ProjectView: React.FC<ProjectViewProps> = ({ project, onBack }) => {
  const [showCreateItemModal, setShowCreateItemModal] = useState(false);
  const [projectFiles, setProjectFiles] = useState<any[]>([]);
  const [projectVersions, setProjectVersions] = useState<any[]>([]);
  const [selectedFile, setSelectedFile] = useState<any>(null);
  
  const { fetchProjectFiles, fetchProjectVersions } = useProjects();
  const { items, fetchItems } = useItems();

  // Filter items that belong to this project
  const projectItems = items.filter(item => item.project_id === project.id);

  useEffect(() => {
    loadProjectData();
  }, [project.id]);

  const loadProjectData = async () => {
    const [files, versions] = await Promise.all([
      fetchProjectFiles(project.id),
      fetchProjectVersions(project.id)
    ]);
    setProjectFiles(files);
    setProjectVersions(versions);
  };

  const handleCreateItemSuccess = async () => {
    setShowCreateItemModal(false);
    await fetchItems();
  };

  const getFileIcon = (filePath: string) => {
    const ext = filePath.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'js':
      case 'ts':
      case 'jsx':
      case 'tsx':
      case 'py':
      case 'java':
      case 'cpp':
      case 'c':
        return <Code className="h-4 w-4 text-blue-500" />;
      default:
        return <FileText className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{project.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant={project.is_public ? "default" : "secondary"}>
                {project.is_public ? 'Public' : 'Private'}
              </Badge>
              {project.github_repo_url && (
                <Badge variant="outline" className="gap-1">
                  <Github className="h-3 w-3" />
                  Connected
                </Badge>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button onClick={() => setShowCreateItemModal(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Item
          </Button>
          <Button variant="outline" className="gap-2">
            <Upload className="h-4 w-4" />
            Upload Files
          </Button>
        </div>
      </div>

      {project.description && (
        <p className="text-muted-foreground">{project.description}</p>
      )}

      <Tabs defaultValue="items" className="w-full">
        <TabsList>
          <TabsTrigger value="items">Items ({projectItems.length})</TabsTrigger>
          <TabsTrigger value="files">Files ({projectFiles.length})</TabsTrigger>
          <TabsTrigger value="versions">Versions ({projectVersions.length})</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="items" className="space-y-4">
          <ItemList
            items={projectItems}
            title={`${project.name} Items`}
            onItemClick={() => {}}
            loading={false}
          />
        </TabsContent>

        <TabsContent value="files" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Project Files</h3>
              <div className="space-y-2">
                {projectFiles.map((file) => (
                  <div
                    key={file.id}
                    className={`p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors ${
                      selectedFile?.id === file.id ? 'border-primary bg-primary/5' : ''
                    }`}
                    onClick={() => setSelectedFile(file)}
                  >
                    <div className="flex items-center gap-2">
                      {getFileIcon(file.file_path)}
                      <span className="text-sm font-medium">{file.file_path}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {file.size_bytes} bytes • {new Date(file.updated_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
                {projectFiles.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No files uploaded yet
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              {selectedFile ? (
                <>
                  <h3 className="text-lg font-semibold">{selectedFile.file_path}</h3>
                  <CodeBlock
                    code={selectedFile.content}
                    language={selectedFile.file_type || 'text'}
                    showLineNumbers={true}
                  />
                </>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Select a file to view its contents
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="versions" className="space-y-4">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Version History</h3>
            <div className="space-y-3">
              {projectVersions.map((version) => (
                <div key={version.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">{version.version_name}</h4>
                      {version.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {version.description}
                        </p>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(version.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  {version.commit_hash && (
                    <div className="mt-2">
                      <Badge variant="outline" className="text-xs">
                        {version.commit_hash.substring(0, 7)}
                      </Badge>
                    </div>
                  )}
                </div>
              ))}
              {projectVersions.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No versions created yet
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Project Settings</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Project Name</label>
                <p className="text-sm text-muted-foreground">{project.name}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium">GitHub Repository</label>
                <p className="text-sm text-muted-foreground">
                  {project.github_repo_url || 'Not connected'}
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium">Visibility</label>
                <p className="text-sm text-muted-foreground">
                  {project.is_public ? 'Public' : 'Private'}
                </p>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <CreateItemModal
        open={showCreateItemModal}
        onClose={() => setShowCreateItemModal(false)}
        onSuccess={handleCreateItemSuccess}
        projectId={project.id}
      />
    </div>
  );
};