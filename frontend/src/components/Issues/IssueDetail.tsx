import React, { useEffect, useState } from 'react';
import { Issue, Comment } from '../../types';
import { ArrowLeft, Edit, Trash2, MessageSquare, Calendar, User, Flag, Tag } from 'lucide-react';
import { getPriorityBadgeClasses, getTypeBadgeClasses } from '../../utils/issueUi';
import { getIssue } from '../../api/issues';
import { listComments, createComment } from '../../api/comments';
import { attachToIssue } from '../../api/uploads';
import FileAttachment from '../FileAttachment/FileAttachment';

interface IssueDetailProps {
  issue?: Issue; // Made optional to handle undefined case
  onBack: () => void;
  onEdit: () => void;
  onDelete?: () => void;
}

const IssueDetail: React.FC<IssueDetailProps> = ({ issue, onBack, onEdit, onDelete }) => {
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [detail, setDetail] = useState<Issue | null>(issue || null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Early return if no issue is provided
  if (!issue) {
    return (
      <div className="p-6 max-w-4xl mx-auto bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="flex items-center space-x-4 mb-6">
          <button
            onClick={onBack}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Issue Not Found</h1>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <p className="text-gray-600 dark:text-gray-400">The issue you're looking for could not be found.</p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (!issue?.id) return;
    
    (async () => {
      try {
        setLoading(true);
        const fresh = await getIssue((issue as any)._id || issue.id);
        setDetail(fresh as any);
        const c = await listComments((issue as any)._id || issue.id);
        setComments(c as any);
      } catch (e) { 
        console.error(e); 
      } finally { 
        setLoading(false); 
      }
    })();
  }, [issue?.id]);

  const handleAddComment = async () => {
    if (!newComment.trim() || !detail) return;
    try {
      setSaving(true);
      const c = await createComment((detail as any)._id || detail.id, newComment.trim());
      setComments((prev) => [...prev, c as any]);
      setNewComment('');
    } catch (e) { 
      console.error(e); 
    } finally { 
      setSaving(false); 
    }
  };

  const handleAttachmentUpload = async (files: FileList) => {
    const file = files[0];
    if (!file || !detail) return;
    try {
      setSaving(true);
      await attachToIssue((detail as any)._id || detail.id, file);
      setAttachments((prev) => [...prev, { 
        id: Date.now().toString(), 
        name: file.name, 
        size: file.size, 
        type: file.type, 
        url: '#', 
        uploadedAt: new Date().toISOString(), 
        uploadedBy: { name: 'You', avatar: '' } 
      }]);
    } catch (e) { 
      console.error(e); 
    } finally { 
      setSaving(false); 
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'todo': return 'text-gray-600 bg-gray-100';
      case 'in-progress': return 'text-blue-600 bg-blue-100';
      case 'peer-review': return 'text-purple-600 bg-purple-100';
      case 'done': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = getPriorityBadgeClasses;
  const getTypeColor = getTypeBadgeClasses;

  // Show loading state while fetching
  if (loading && !detail) {
    return (
      <div className="p-6 max-w-4xl mx-auto bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="flex items-center justify-center py-12">
          <p className="text-gray-600 dark:text-gray-400">Loading issue details...</p>
        </div>
      </div>
    );
  }

  // Safety check - should not happen but prevents crashes
  if (!detail) {
    return (
      <div className="p-6 max-w-4xl mx-auto bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="flex items-center space-x-4 mb-6">
          <button
            onClick={onBack}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Issue Not Found</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{detail.key}</h1>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={onEdit}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <Edit className="w-4 h-4" />
            <span>Edit</span>
          </button>
          {onDelete && (
            <button
              onClick={onDelete}
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Issue Title & Description */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">{detail.title}</h2>
            <div className="prose max-w-none text-gray-700 dark:text-gray-300">
              {detail.description || 'No description provided.'}
            </div>
            <div className="mt-6">
              <FileAttachment attachments={attachments as any} onAttachmentsChange={setAttachments as any} />
              {/* Simple input for upload: */}
              <input 
                type="file" 
                className="mt-3 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" 
                onChange={(e) => e.target.files && handleAttachmentUpload(e.target.files)} 
              />
            </div>
          </div>

          {/* Comments */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                <MessageSquare className="w-5 h-5 mr-2" />
                Comments ({comments.length})
              </h3>
            </div>
            
            <div className="p-6">
              {/* Add Comment */}
              <div className="mb-6">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  rows={3}
                />
                <div className="mt-2 flex justify-end">
                  <button
                    onClick={handleAddComment}
                    disabled={saving || !newComment.trim()}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? 'Adding...' : 'Add Comment'}
                  </button>
                </div>
              </div>

              {/* Comments List */}
              <div className="space-y-4">
                {comments.map((comment, idx) => (
                  <div key={(comment as any).id || (comment as any)._id || `comment-${idx}`} className="flex space-x-3">
                    <img
                      src={comment.author?.avatar || '/default-avatar.png'}
                      alt={comment.author?.name || 'Unknown'}
                      className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-600"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/default-avatar.png';
                      }}
                    />
                    <div className="flex-1 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-900 dark:text-white">{comment.author?.name || 'Unknown'}</span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300">{comment.text}</p>
                    </div>
                  </div>
                ))}
                {comments.length === 0 && (
                  <p className="text-gray-500 dark:text-gray-400 text-center py-8">No comments yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Status */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center">
              <Tag className="w-4 h-4 mr-2" />
              Status
            </h4>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(detail.status)} dark:bg-opacity-80`}>
              {detail.status.replace('-', ' ').toUpperCase()}
            </span>
          </div>

          {/* Details */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <h4 className="font-medium text-gray-900 dark:text-white mb-3">Details</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                  <Flag className="w-4 h-4 mr-2" />
                  Priority
                </span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(detail.priority)}`}>
                  {detail.priority.toUpperCase()}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                  <Tag className="w-4 h-4 mr-2" />
                  Type
                </span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(detail.type)}`}>
                  {detail.type.toUpperCase()}
                </span>
              </div>

              {detail.reporter && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                    <User className="w-4 h-4 mr-2" />
                    Reporter
                  </span>
                  <div className="flex items-center space-x-2">
                    <img
                      src={detail.reporter.avatar || '/default-avatar.png'}
                      alt={detail.reporter.name || 'Unknown'}
                      className="w-6 h-6 rounded-full border border-gray-200 dark:border-gray-600"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/default-avatar.png';
                      }}
                    />
                    <span className="text-sm font-medium text-gray-900 dark:text-white">{detail.reporter.name || 'Unknown'}</span>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                  <User className="w-4 h-4 mr-2" />
                  Assignee
                </span>
                <div className="flex items-center space-x-2">
                  {detail.assignee ? (
                    <>
                      <img
                        src={detail.assignee.avatar || '/default-avatar.png'}
                        alt={detail.assignee.name || 'Unassigned'}
                        className="w-6 h-6 rounded-full border border-gray-200 dark:border-gray-600"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/default-avatar.png';
                        }}
                      />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{detail.assignee.name || 'Unassigned'}</span>
                    </>
                  ) : (
                    <span className="text-sm text-gray-500 dark:text-gray-400">Unassigned</span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                  <Calendar className="w-4 h-4 mr-2" />
                  Created
                </span>
                <span className="text-sm text-gray-900 dark:text-white">{new Date(detail.createdAt).toLocaleDateString()}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                  <Calendar className="w-4 h-4 mr-2" />
                  Updated
                </span>
                <span className="text-sm text-gray-900 dark:text-white">{new Date(detail.updatedAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Project Info */}
          {detail.project && (
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
              <h4 className="font-medium text-gray-900 dark:text-white mb-3">Project</h4>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded flex items-center justify-center">
                  <span className="text-blue-600 dark:text-blue-400 font-bold text-sm">{detail.project.key}</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{detail.project.name}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{detail.project.description}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IssueDetail;