
import { User, Category, Item, ItemType, UserRole } from './types';

export const mockUser: User = {
  id: 1,
  email: 'user@example.com',
  role: UserRole.USER
};

export const mockCategories: Category[] = [
  { id: 1, name: 'DevOps', itemCount: 15 },
  { id: 2, name: 'Frontend', itemCount: 8 },
  { id: 3, name: 'Backend', itemCount: 12 },
  { id: 4, name: 'Database', itemCount: 6 },
  { id: 5, name: 'Security', itemCount: 4 },
  { id: 6, name: 'Tools', itemCount: 10 }
];

export const mockItems: Item[] = [
  {
    id: 1,
    type: ItemType.Command,
    content: `# Docker Commands

## Build and run a container
\`\`\`bash
docker build -t my-app .
docker run -p 3000:3000 my-app
\`\`\`

## View running containers
\`\`\`bash
docker ps
\`\`\`

## Stop all containers
\`\`\`bash
docker stop $(docker ps -aq)
\`\`\``,
    tags: ['docker', 'containers', 'devops'],
    createdAt: '2024-01-15T10:30:00Z',
    favorite: true,
    important: true,
    secure: false,
    category: mockCategories[0],
    owner: mockUser
  },
  {
    id: 2,
    type: ItemType.Config,
    content: `# Nginx Configuration

\`\`\`nginx
server {
    listen 80;
    server_name example.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
    }
}
\`\`\``,
    tags: ['nginx', 'proxy', 'web-server'],
    createdAt: '2024-01-14T15:45:00Z',
    favorite: false,
    important: true,
    secure: false,
    category: mockCategories[0],
    owner: mockUser
  },
  {
    id: 3,
    type: ItemType.Link,
    content: `# Useful Development Resources

## Documentation
- [React Docs](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)

## Tools
- [Figma](https://figma.com) - Design tool
- [Vercel](https://vercel.com) - Deployment platform
- [Supabase](https://supabase.com) - Backend as a service`,
    tags: ['documentation', 'tools', 'resources'],
    createdAt: '2024-01-13T09:20:00Z',
    favorite: true,
    important: false,
    secure: false,
    category: mockCategories[1],
    owner: mockUser
  },
  {
    id: 4,
    type: ItemType.Credential,
    content: `# API Keys and Credentials

## Development Environment
- Database URL: \`postgresql://user:pass@localhost:5432/dev_db\`
- Redis URL: \`redis://localhost:6379\`
- JWT Secret: \`dev_secret_key_12345\`

## Third Party Services
- Stripe Test Key: \`sk_test_...\`
- SendGrid API Key: \`SG.xxx\`

⚠️ **Never commit these to version control!**`,
    tags: ['credentials', 'api-keys', 'secrets'],
    createdAt: '2024-01-12T14:10:00Z',
    favorite: false,
    important: true,
    secure: true,
    category: mockCategories[4],
    owner: mockUser
  },
  {
    id: 5,
    type: ItemType.Note,
    content: `# Meeting Notes - Product Planning

**Date:** January 10, 2024
**Attendees:** John, Sarah, Mike

## Key Decisions
1. Migration to TypeScript to be completed by Q2
2. New authentication system using NextAuth.js
3. Performance optimization - target 90+ Lighthouse score

## Action Items
- [ ] Set up TypeScript config - John
- [ ] Research authentication options - Sarah  
- [ ] Create performance benchmarks - Mike

## Next Meeting
January 17, 2024 - Review progress and plan sprint`,
    tags: ['meeting', 'planning', 'typescript'],
    createdAt: '2024-01-11T16:30:00Z',
    favorite: false,
    important: false,
    secure: false,
    category: mockCategories[1],
    owner: mockUser
  },
  {
    id: 6,
    type: ItemType.Command,
    content: `# Git Commands Cheat Sheet

## Basic Operations
\`\`\`bash
# Clone repository
git clone <repository-url>

# Check status
git status

# Add files
git add .
git add <filename>

# Commit changes
git commit -m "commit message"

# Push changes
git push origin main
\`\`\`

## Branching
\`\`\`bash
# Create new branch
git checkout -b feature/new-feature

# Switch branches
git checkout main

# Merge branch
git merge feature/new-feature

# Delete branch
git branch -d feature/new-feature
\`\`\``,
    tags: ['git', 'version-control', 'commands'],
    createdAt: '2024-01-10T11:15:00Z',
    favorite: true,
    important: true,
    secure: false,
    category: mockCategories[5],
    owner: mockUser
  }
];
