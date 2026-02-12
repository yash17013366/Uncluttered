import React, { useState, useEffect } from 'react';
import { Bell, X, Check, AlertCircle, User, MessageSquare, GitBranch, Calendar, Settings } from 'lucide-react';

interface Notification {
  id: string;
  type: 'assignment' | 'comment' | 'status_change' | 'due_date' | 'mention' | 'system';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  actor?: {
    name: string;
    avatar: string;
  };
  issue?: {
    key: string;
    title: string;
  };
}

const NotificationCenter: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Mock notifications data
  useEffect(() => {
    const mockNotifications: Notification[] = [
      {
        id: '1',
        type: 'assignment',
        title: 'Assigned to new issue',
        message: 'You have been assigned to ECP-15: Fix payment gateway integration',
        timestamp: '2024-12-20T10:30:00Z',
        read: false,
        actionUrl: '/issues/ECP-15',
        actor: {
          name: 'Jane Smith',
          avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?w=150&h=150&fit=crop&crop=face'
        },
        issue: {
          key: 'ECP-15',
          title: 'Fix payment gateway integration'
        }
      },
      {
        id: '2',
        type: 'comment',
        title: 'New comment on issue',
        message: 'John Doe commented on ECP-12: "The implementation looks good, just need to add error handling"',
        timestamp: '2024-12-20T09:15:00Z',
        read: false,
        actionUrl: '/issues/ECP-12',
        actor: {
          name: 'John Doe',
          avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?w=150&h=150&fit=crop&crop=face'
        },
        issue: {
          key: 'ECP-12',
          title: 'Implement user authentication'
        }
      },
      {
        id: '3',
        type: 'status_change',
        title: 'Issue status changed',
        message: 'ECP-8 has been moved to Peer Review',
        timestamp: '2024-12-20T08:45:00Z',
        read: true,
        actionUrl: '/issues/ECP-8',
        actor: {
          name: 'Mike Johnson',
          avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?w=150&h=150&fit=crop&crop=face'
        },
        issue: {
          key: 'ECP-8',
          title: 'Setup CI/CD pipeline'
        }
      },
      {
        id: '4',
        type: 'due_date',
        title: 'Due date approaching',
        message: 'ECP-5 is due tomorrow',
        timestamp: '2024-12-19T16:30:00Z',
        read: false,
        actionUrl: '/issues/ECP-5',
        issue: {
          key: 'ECP-5',
          title: 'Design mobile wireframes'
        }
      },
      {
        id: '5',
        type: 'mention',
        title: 'You were mentioned',
        message: 'Jane Smith mentioned you in a comment on ECP-3',
        timestamp: '2024-12-19T14:20:00Z',
        read: true,
        actionUrl: '/issues/ECP-3',
        actor: {
          name: 'Jane Smith',
          avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?w=150&h=150&fit=crop&crop=face'
        },
        issue: {
          key: 'ECP-3',
          title: 'Code review for payment integration'
        }
      },
      {
        id: '6',
        type: 'system',
        title: 'System maintenance',
        message: 'Scheduled maintenance will occur tonight from 2-4 AM UTC',
        timestamp: '2024-12-19T10:00:00Z',
        read: true
      }
    ];

    setNotifications(mockNotifications);
    setUnreadCount(mockNotifications.filter(n => !n.read).length);
  }, []);

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'assignment':
        return <User className="w-4 h-4 text-blue-600" />;
      case 'comment':
        return <MessageSquare className="w-4 h-4 text-green-600" />;
      case 'status_change':
        return <GitBranch className="w-4 h-4 text-purple-600" />;
      case 'due_date':
        return <Calendar className="w-4 h-4 text-orange-600" />;
      case 'mention':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      case 'system':
        return <Settings className="w-4 h-4 text-gray-600" />;
      default:
        return <Bell className="w-4 h-4 text-gray-600" />;
    }
  };

  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'assignment':
        return 'border-l-blue-500 bg-blue-50 dark:bg-blue-900/10';
      case 'comment':
        return 'border-l-green-500 bg-green-50 dark:bg-green-900/10';
      case 'status_change':
        return 'border-l-purple-500 bg-purple-50 dark:bg-purple-900/10';
      case 'due_date':
        return 'border-l-orange-500 bg-orange-50 dark:bg-orange-900/10';
      case 'mention':
        return 'border-l-red-500 bg-red-50 dark:bg-red-900/10';
      case 'system':
        return 'border-l-gray-500 bg-gray-50 dark:bg-gray-900/10';
      default:
        return 'border-l-gray-500 bg-gray-50 dark:bg-gray-900/10';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
    setUnreadCount(0);
  };

  const deleteNotification = (notificationId: string) => {
    const notification = notifications.find(n => n.id === notificationId);
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    if (notification && !notification.read) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  const unreadNotifications = notifications.filter(n => !n.read);
  const readNotifications = notifications.filter(n => n.read);

  return (
    <div className="relative">
      {/* Notification Bell */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-medium rounded-full h-5 w-5 flex items-center justify-center animate-pulse-soft">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-96 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-soft-lg z-50 animate-slide-down">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
              {unreadCount > 0 && (
                <span className="bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 text-xs font-medium px-2 py-1 rounded-full">
                  {unreadCount} new
                </span>
              )}
            </div>
            <div className="flex items-center space-x-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium transition-colors"
                >
                  Mark all read
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400">No notifications yet</p>
              </div>
            ) : (
              <div className="p-2">
                {/* Unread Notifications */}
                {unreadNotifications.length > 0 && (
                  <div>
                    <div className="text-xs font-medium text-gray-500 dark:text-gray-400 px-3 py-2">
                      NEW ({unreadNotifications.length})
                    </div>
                    {unreadNotifications.map(notification => (
                      <div
                        key={notification.id}
                        className={`relative border-l-4 ${getNotificationColor(notification.type)} mb-2 rounded-lg p-3 cursor-pointer hover:bg-opacity-80 transition-all animate-fade-in`}
                      >
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0 mt-0.5">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                                {notification.title}
                              </h4>
                              <div className="flex items-center space-x-1">
                                <button
                                  onClick={() => markAsRead(notification.id)}
                                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                                  title="Mark as read"
                                >
                                  <Check className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => deleteNotification(notification.id)}
                                  className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                                  title="Delete"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                              {notification.message}
                            </p>
                            {notification.actor && (
                              <div className="flex items-center space-x-2 mt-2">
                                <img
                                  src={notification.actor.avatar}
                                  alt={notification.actor.name}
                                  className="w-4 h-4 rounded-full"
                                />
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {notification.actor.name}
                                </span>
                              </div>
                            )}
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-xs text-gray-400 dark:text-gray-500">
                                {formatTimestamp(notification.timestamp)}
                              </span>
                              {notification.issue && (
                                <span className="text-xs font-medium text-purple-600 dark:text-purple-400">
                                  {notification.issue.key}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Read Notifications */}
                {readNotifications.length > 0 && (
                  <div>
                    <div className="text-xs font-medium text-gray-500 dark:text-gray-400 px-3 py-2 mt-4">
                      PREVIOUS
                    </div>
                    {readNotifications.map(notification => (
                      <div
                        key={notification.id}
                        className="relative border-l-4 border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 mb-2 rounded-lg p-3 cursor-pointer hover:bg-opacity-80 transition-all opacity-75"
                      >
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0 mt-0.5">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {notification.title}
                              </h4>
                              <button
                                onClick={() => deleteNotification(notification.id)}
                                className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                                title="Delete"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                              {notification.message}
                            </p>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-xs text-gray-400 dark:text-gray-500">
                                {formatTimestamp(notification.timestamp)}
                              </span>
                              {notification.issue && (
                                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                  {notification.issue.key}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="p-3 border-t border-gray-200 dark:border-gray-700">
              <button className="w-full text-center text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium transition-colors">
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;

