
'use client';

import { useEffect, useState } from 'react';

type ChatUser = {
  id: number;
  name: string | null;
  email: string;
  role: string;
};

type ChatMessage = {
  id: number;
  senderId: number;
  receiverId: number;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export default function ChatPage() {
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedUser, setSelectedUser] = useState<number | null>(null);
  const [text, setText] = useState('');
  const [myId, setMyId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function loadData() {
    try {
      const [usersRes, messagesRes] = await Promise.all([
        fetch('/api/chat/users'),
        fetch('/api/chat')
      ]);

      const usersData = await usersRes.json();
      const messagesData = await messagesRes.json();

      if (!usersRes.ok) {
        throw new Error(usersData.error || 'Could not load users');
      }

      if (!messagesRes.ok) {
        throw new Error(messagesData.error || 'Could not load messages');
      }

      setUsers(usersData);
      setMessages(messagesData);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const loadMyId = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setMyId(data.id ?? data.user?.id ?? null);
        }
      } catch {
        // User ID will be resolved from messages when possible.
      }
    };

    loadMyId();
  }, []);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedUser || !text.trim()) return;

    setSending(true);
    setError('');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receiverId: selectedUser,
          message: text
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Message could not be sent');
      }

      setMessages(prev => [...prev, data]);
      setText('');

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Send failed');
    } finally {
      setSending(false);
    }
  }

  const selected = users.find(user => user.id === selectedUser);

  const conversation = messages.filter(message =>
    selectedUser !== null &&
    (
      (message.senderId === selectedUser) ||
      (message.receiverId === selectedUser)
    )
  );

  return (
    <main style={{
      maxWidth: 1000,
      margin: 'auto',
      padding: 24,
      color: '#0f172a'
    }}>
      <h1 style={{ fontSize: 30, fontWeight: 'bold', marginBottom: 20 }}>
        Eventora Chat
      </h1>

      {error && (
        <p style={{ color: '#dc2626', marginBottom: 15 }}>{error}</p>
      )}

      {loading ? (
        <p>Loading chat...</p>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(200px, 280px) 1fr',
          gap: 16,
          minHeight: 500
        }}>
          <section style={{
            border: '1px solid #ddd',
            borderRadius: 10,
            padding: 14
          }}>
            <h2 style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 12 }}>
              Users
            </h2>

            {users.length === 0 ? (
              <p>No other users found.</p>
            ) : users.map(user => (
              <button
                key={user.id}
                onClick={() => setSelectedUser(user.id)}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  padding: 12,
                  marginBottom: 8,
                  border: '1px solid #ddd',
                  borderRadius: 7,
                  background: selectedUser === user.id ? '#dbeafe' : 'white',
                  cursor: 'pointer'
                }}
              >
                <strong>{user.name || user.email}</strong>
                <br />
                <small>{user.role}</small>
                <br />
                <small>{user.email}</small>
              </button>
            ))}
          </section>

          <section style={{
            border: '1px solid #ddd',
            borderRadius: 10,
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            minWidth: 0
          }}>
            <h2 style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 12 }}>
              {selected ? `Chat with ${selected.name || selected.email}` : 'Select a user'}
            </h2>

            <div style={{
              flex: 1,
              minHeight: 350,
              maxHeight: 450,
              overflowY: 'auto',
              background: '#f8fafc',
              borderRadius: 8,
              padding: 12
            }}>
              {!selectedUser ? (
                <p>Select a user from the left side to start chatting.</p>
              ) : conversation.length === 0 ? (
                <p>No messages yet. Send your first message!</p>
              ) : conversation.map(message => {
                const mine = myId !== null
                  ? message.senderId === myId
                  : message.receiverId === selectedUser;

                return (
                  <div
                    key={message.id}
                    style={{
                      display: 'flex',
                      justifyContent: mine ? 'flex-end' : 'flex-start',
                      marginBottom: 12
                    }}
                  >
                    <div style={{
                      maxWidth: '80%',
                      padding: '10px 14px',
                      borderRadius: 10,
                      background: mine ? '#2563eb' : '#e2e8f0',
                      color: mine ? 'white' : '#0f172a'
                    }}>
                      <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                        {message.message}
                      </p>
                      <small style={{ opacity: 0.8 }}>
                        {new Date(message.createdAt).toLocaleString()}
                      </small>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={sendMessage}
              style={{ display: 'flex', gap: 8, marginTop: 12 }}
            >
              <input
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Type your message..."
                disabled={!selectedUser || sending}
                style={{
                  flex: 1,
                  minWidth: 0,
                  padding: 12,
                  border: '1px solid #ccc',
                  borderRadius: 7
                }}
              />

              <button
                type="submit"
                disabled={!selectedUser || !text.trim() || sending}
                style={{
                  padding: '10px 18px',
                  background: '#2563eb',
                  color: 'white',
                  border: 0,
                  borderRadius: 7,
                  cursor: 'pointer'
                }}
              >
                {sending ? 'Sending...' : 'Send'}
              </button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

