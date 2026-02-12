import { User, Project, Issue } from '../types';

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Aman',
    email: 'aman@company.com',
    avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?w=150&h=150&fit=crop&crop=face'
  },
  {
    id: '2',
    name: 'Jane',
    email: 'jane@company.com',
    avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?w=150&h=150&fit=crop&crop=face'
  },
  {
    id: '3',
    name: 'Mike',
    email: 'mike@company.com',
    avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?w=150&h=150&fit=crop&crop=face'
  }
];

export const mockProjects: Project[] = [
  {
    id: '1',
    name: 'E-commerce Platform',
    key: 'ECP',
    description: 'Building a modern e-commerce platform with React and Node.js',
    lead: mockUsers[0],
    members: mockUsers,
    createdAt: '2024-01-15',
    updatedAt: '2024-12-20'
  },
  {
    id: '2',
    name: 'Mobile App',
    key: 'MOB',
    description: 'Cross-platform mobile application development',
    lead: mockUsers[1],
    members: [mockUsers[1], mockUsers[2]],
    createdAt: '2024-02-01',
    updatedAt: '2024-12-19'
  }
];

export const mockIssues: Issue[] = [
  {
    id: '1',
    key: 'ECP-1',
    title: 'Implement user authentication',
    description: 'Create a secure authentication system with JWT tokens and password hashing.',
    status: 'in-progress',
    priority: 'high',
    type: 'story',
    assignee: mockUsers[0],
    reporter: mockUsers[1],
    project: mockProjects[0],
    createdAt: '2024-12-18',
    updatedAt: '2024-12-20',
    comments: []
  },
  {
    id: '2',
    key: 'ECP-2',
    title: 'Fix login button styling',
    description: 'The login button appears too small on mobile devices.',
    status: 'todo',
    priority: 'medium',
    type: 'bug',
    assignee: mockUsers[2],
    reporter: mockUsers[0],
    project: mockProjects[0],
    createdAt: '2024-12-19',
    updatedAt: '2024-12-19',
    comments: []
  },
  {
    id: '3',
    key: 'ECP-3',
    title: 'Setup CI/CD pipeline',
    description: 'Configure automated testing and deployment pipeline.',
    status: 'done',
    priority: 'high',
    type: 'task',
    assignee: mockUsers[1],
    reporter: mockUsers[0],
    project: mockProjects[0],
    createdAt: '2024-12-15',
    updatedAt: '2024-12-18',
    comments: []
  },
  {
    id: '4',
    key: 'MOB-1',
    title: 'Design mobile wireframes',
    description: 'Create wireframes for the mobile application user interface.',
    status: 'peer-review',
    priority: 'medium',
    type: 'story',
    assignee: mockUsers[1],
    reporter: mockUsers[2],
    project: mockProjects[1],
    createdAt: '2024-12-20',
    updatedAt: '2024-12-20',
    comments: []
  },
  {
    id: '5',
    key: 'ECP-4',
    title: 'Code review for payment integration',
    description: 'Review the payment gateway integration code for security and best practices.',
    status: 'peer-review',
    priority: 'high',
    type: 'task',
    assignee: mockUsers[0],
    reporter: mockUsers[1],
    project: mockProjects[0],
    createdAt: '2024-12-19',
    updatedAt: '2024-12-20',
    comments: []
  }
];