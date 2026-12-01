
'use client';

import { useEffect, useState } from 'react';

type Category = {
  id: number;
  name: string;
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  async function loadCategories() {
    setLoading(true);
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Categories load failed');
      setCategories(Array.isArray(data) ? data : data.categories || []);
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function saveCategory(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');

    try {
      const isEditing = editingId !== null;
      const res = await fetch(
        isEditing ? `/api/categories/${editingId}` : '/api/categories',
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Operation failed');

      setName('');
      setEditingId(null);
      setMessage(isEditing ? 'Category updated successfully!' : 'Category added successfully!');
      await loadCategories();
    } catch (error: any) {
      setMessage(error.message);
    }
  }

  function startEdit(category: Category) {
    setEditingId(category.id);
    setName(category.name);
    setMessage('');
  }

  function cancelEdit() {
    setEditingId(null);
    setName('');
    setMessage('');
  }

  async function deleteCategory(id: number) {
    if (!confirm('Are you sure you want to delete this category?')) return;

    try {
      const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');

      setMessage('Category deleted successfully!');
      if (editingId === id) cancelEdit();
      await loadCategories();
    } catch (error: any) {
      setMessage(error.message);
    }
  }

  return (
    <main style={{ padding: 30, maxWidth: 850, margin: 'auto' }}>
      <h1 style={{ fontSize: 28, fontWeight: 'bold' }}>
        Category Management
      </h1>

      <form onSubmit={saveCategory} style={{ display: 'flex', gap: 10, margin: '25px 0' }}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter category name"
          required
          style={{ flex: 1, padding: 12, border: '1px solid #ccc', borderRadius: 6 }}
        />
        <button type="submit" style={{ padding: '12px 20px', background: '#2563eb', color: 'white', border: 0, borderRadius: 6 }}>
          {editingId !== null ? 'Update Category' : 'Add Category'}
        </button>

        {editingId !== null && (
          <button type="button" onClick={cancelEdit} style={{ padding: '12px', border: '1px solid #ccc', borderRadius: 6 }}>
            Cancel
          </button>
        )}
      </form>

      {message && <p style={{ marginBottom: 15 }}>{message}</p>}

      <h2 style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 12 }}>
        Existing Categories
      </h2>

      {loading ? (
        <p>Loading...</p>
      ) : categories.length === 0 ? (
        <p>No categories found.</p>
      ) : (
        categories.map((category) => (
          <div key={category.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 14, border: '1px solid #ddd', borderRadius: 6, marginBottom: 10 }}>
            <span>{category.name}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => startEdit(category)}
                style={{ padding: '8px 14px', background: '#2563eb', color: 'white', border: 0, borderRadius: 5 }}
              >
                Edit
              </button>
              <button
                onClick={() => deleteCategory(category.id)}
                style={{ padding: '8px 14px', background: '#dc2626', color: 'white', border: 0, borderRadius: 5 }}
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

