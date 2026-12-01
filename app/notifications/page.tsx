
'use client';

import { useEffect, useState } from 'react';

type Notification = {
  id: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export default function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  async function loadNotifications() {
    try {
      const res = await fetch('/api/notifications');
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Could not load notifications');

      setItems(data);
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  async function markAllRead() {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Update failed');

      setMessage('All notifications marked as read!');
      await loadNotifications();
    } catch (error: any) {
      setMessage(error.message);
    }
  }

  async function deleteNotification(id: number) {
    if (!confirm('Delete this notification?')) return;

    try {
      const res = await fetch(`/api/notifications/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Delete failed');

      setMessage('Notification deleted successfully!');
      await loadNotifications();
    } catch (error: any) {
      setMessage(error.message);
    }
  }

  const unreadCount = items.filter(item => !item.isRead).length;

  return (
    <main style={{ maxWidth: 850, margin: 'auto', padding: 30 }}>
      <h1 style={{ fontSize: 28, fontWeight: 'bold' }}>
        My Notifications
      </h1>

      <p style={{ margin: '12px 0' }}>
        Unread Notifications: {unreadCount}
      </p>

      <button
        onClick={markAllRead}
        disabled={unreadCount === 0}
        style={{
          padding: '10px 16px',
          background: '#2563eb',
          color: 'white',
          border: 0,
          borderRadius: 6,
          cursor: 'pointer',
          marginBottom: 20,
        }}
      >
        Mark All as Read
      </button>

      {message && <p style={{ marginBottom: 15 }}>{message}</p>}

      {loading ? (
        <p>Loading notifications...</p>
      ) : items.length === 0 ? (
        <p>No notifications yet.</p>
      ) : (
        items.map(item => (
          <div
            key={item.id}
            style={{
              padding: 16,
              marginBottom: 12,
              border: '1px solid #ddd',
              borderRadius: 8,
              background: item.isRead ? '#f8fafc' : '#eff6ff',
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
            }}>
              <strong>{item.title}</strong>

              <span style={{
                color: item.isRead ? '#64748b' : '#2563eb',
                fontSize: 13,
              }}>
                {item.isRead ? 'Read' : 'Unread'}
              </span>
            </div>

            <p style={{ margin: '10px 0' }}>{item.message}</p>

            <small style={{ color: '#64748b' }}>
              {new Date(item.createdAt).toLocaleString()}
            </small>

            <div style={{ marginTop: 12 }}>
              <button
                onClick={() => deleteNotification(item.id)}
                style={{
                  padding: '8px 12px',
                  background: '#dc2626',
                  color: 'white',
                  border: 0,
                  borderRadius: 5,
                  cursor: 'pointer',
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </main>
  );
}

