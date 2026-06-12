import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { Plus, Edit, Trash2, Mail, Shield, User as UserIcon } from 'lucide-react';
import { getProjectMembers, addProjectMember, removeProjectMember } from '../../api/projects';
import { findUserByEmail, createUser } from '../../api/users';
import { useToast } from '../../hooks/useToast';

interface TeamMember extends User {
  role: string;
  joinedAt: string;
}

interface TeamManagementProps {
  projectId?: string;
  onMembersChanged?: (members: Array<{ _id: string; name: string }>) => void;
}

const TeamManagement: React.FC<TeamManagementProps> = ({ projectId, onMembersChanged }) => {
  const toast = useToast();
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'member'
  });

  useEffect(() => {
    if (projectId) {
      loadMembers();
    } else {
      setIsLoading(false);
    }
  }, [projectId]);

  const loadMembers = async () => {
    if (!projectId) return;
    try {
      setIsLoading(true);
      const members = await getProjectMembers(projectId);
      const formatted = members.map((m: any) => ({
        id: m.userId._id || m.userId.id,
        name: m.userId.name,
        email: m.userId.email,
        avatar: m.userId.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(m.userId.name)}&background=6366f1&color=fff`,
        role: m.role || 'member',
        joinedAt: m.createdAt || new Date().toISOString()
      }));
      setTeamMembers(formatted);
      onMembersChanged?.(formatted.map((m) => ({ _id: m.id, name: m.name })));
    } catch (e: any) {
      console.error(e);
      toast.error('Failed to load team members');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) {
      toast.error('No project selected');
      return;
    }

    try {
      if (editingMember) {
        // Note: Role updates would require a separate endpoint
        toast.info('Role updates coming soon');
      } else {
        let user;
        try {
          // Try to find existing user by email
          user = await findUserByEmail(formData.email);
        } catch (err: any) {
          // User doesn't exist, create new user
          if (err.message?.includes('not found') || err.response?.status === 404) {
            if (!formData.name) {
              toast.error('Name is required for new users');
              return;
            }
            user = await createUser(formData.name, formData.email);
            toast.success('New user created and added to project!');
          } else {
            throw err;
          }
        }
        // Add to project
        await addProjectMember(projectId, user._id, formData.role);
        if (!user.name || user.name === formData.name) {
          toast.success('Member added successfully!');
        }
        await loadMembers();
      }

      // Reset form
      setFormData({ name: '', email: '', role: 'member' });
      setShowAddForm(false);
      setEditingMember(null);
    } catch (err: any) {
      toast.error(err.message || 'Failed to add member');
    }
  };

  const handleEdit = (member: TeamMember) => {
    setEditingMember(member);
    setFormData({
      name: member.name,
      email: member.email,
      role: member.role
    });
    setShowAddForm(true);
  };

  const handleDelete = async (memberId: string) => {
    if (!projectId) return;
    if (window.confirm('Are you sure you want to remove this team member?')) {
      try {
        await removeProjectMember(projectId, memberId);
        toast.success('Member removed successfully!');
        await loadMembers();
      } catch (err: any) {
        toast.error(err.message || 'Failed to remove member');
      }
    }
  };

  const handleAddDemoMembers = async () => {
    if (!projectId) return;
    const demoMembers = [
      { name: 'Sneha Iyer', email: 'sneha.iyer@uncluttered.demo', role: 'member' },
      { name: 'Priya Sharma', email: 'priya.sharma@uncluttered.demo', role: 'member' },
      { name: 'Arjun Mehta', email: 'arjun.mehta@uncluttered.demo', role: 'maintainer' },
      { name: 'Rohan Das', email: 'rohan.das@uncluttered.demo', role: 'member' }
    ];

    try {
      for (const demo of demoMembers) {
        let user: any;
        try {
          user = await findUserByEmail(demo.email);
        } catch {
          user = await createUser(demo.name, demo.email);
        }
        await addProjectMember(projectId, user._id || user.id, demo.role);
      }
      toast.success('Demo team members added to project');
      await loadMembers();
    } catch (err: any) {
      toast.error(err.message || 'Failed to add demo members');
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'owner': return 'text-purple-600 bg-purple-50 dark:text-purple-400 dark:bg-purple-900/20';
      case 'maintainer': return 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20';
      case 'member': return 'text-gray-600 bg-gray-50 dark:text-gray-400 dark:bg-gray-800';
      default: return 'text-gray-600 bg-gray-50 dark:text-gray-400 dark:bg-gray-800';
    }
  };

  if (!projectId) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">Please select a project to manage team members</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">Loading team members...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Team Management</h1>
            <p className="text-gray-600 dark:text-gray-400">Manage your team members and their roles</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleAddDemoMembers}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Add demo members
            </button>
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add People</span>
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {editingMember ? 'Edit Team Member' : 'Add Team Member'}
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Name {!editingMember && '*'}
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="John Doe"
                  required={!editingMember}
                  disabled={!!editingMember}
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Required for new users</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="user@example.com"
                  required
                  disabled={!!editingMember}
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {editingMember ? 'Email cannot be changed' : 'User will be created if not found in system'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Role *
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                >
                  <option value="member">Member</option>
                  <option value="maintainer">Maintainer</option>
                  <option value="owner">Owner</option>
                </select>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingMember(null);
                    setFormData({ name: '', email: '', role: 'member' });
                  }}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  {editingMember ? 'Update' : 'Add'} Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Team Members List */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Team Members ({teamMembers.length})
          </h2>
        </div>
        
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {teamMembers.map((member) => (
            <div key={member.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-12 h-12 rounded-full border-2 border-gray-200 dark:border-gray-600"
                  />
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">{member.name}</h3>
                    <div className="flex items-center space-x-4 mt-1">
                      <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
                        <Mail className="w-4 h-4" />
                        <span>{member.email}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
                        <UserIcon className="w-4 h-4" />
                        <span>Joined {new Date(member.joinedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1 ${getRoleColor(member.role)}`}>
                    <Shield className="w-3 h-3" />
                    <span className="capitalize">{member.role}</span>
                  </span>
                  
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleEdit(member)}
                      className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      title="Edit member"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(member.id)}
                      className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                      title="Remove member"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TeamManagement;