import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { blogAPI } from '../services/api';

const CATEGORIES = [
  'Technology', 'Lifestyle', 'Travel', 'Food', 'Health',
  'Business', 'Science', 'Education', 'Entertainment', 'Other',
];

export default function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [form, setForm] = useState({
    title: '',
    content: '',
    excerpt: '',
    category: 'Technology',
    coverImage: '',
    tags: [],
  });
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const fetchBlog = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      // For editing we need to fetch by ID. We'll use getMyBlogs and find the post.
      // Actually, let's use the slug-based fetch won't work here since we have ID.
      // We'll just use getMyBlogs and find
      const { data } = await blogAPI.getMyBlogs({ limit: 100 });
      const blog = data.data.find((b) => b._id === id);
      if (!blog) {
        toast.error('Blog not found');
        return navigate('/dashboard');
      }
      setForm({
        title: blog.title || '',
        content: blog.content || '',
        excerpt: blog.excerpt || '',
        category: blog.category || 'Technology',
        coverImage: blog.coverImage || '',
        tags: blog.tags || [],
      });
    } catch (err) {
      toast.error('Failed to load blog');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchBlog();
  }, [fetchBlog]);

  const validate = () => {
    const errs = {};
    if (!form.title.trim() || form.title.trim().length < 5) {
      errs.title = 'Title must be at least 5 characters';
    }
    if (!form.content.trim() || form.content.trim().length < 20) {
      errs.content = 'Content must be at least 20 characters';
    }
    if (!form.category) {
      errs.category = 'Category is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (status) => {
    if (!validate()) {
      toast.error('Please fix the errors before saving');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, status };
      if (isEditing) {
        await blogAPI.update(id, payload);
        toast.success(status === 'published' ? 'Published!' : 'Draft saved');
      } else {
        await blogAPI.create(payload);
        toast.success(status === 'published' ? 'Published!' : 'Draft saved');
      }
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleTagKeyDown = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const tag = tagInput.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
      if (tag && !form.tags.includes(tag) && form.tags.length < 10) {
        setForm((prev) => ({ ...prev, tags: [...prev.tags, tag] }));
      }
      setTagInput('');
    }
    if (e.key === 'Backspace' && !tagInput && form.tags.length > 0) {
      setForm((prev) => ({ ...prev, tags: prev.tags.slice(0, -1) }));
    }
  };

  const removeTag = (tag) => {
    setForm((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  return (
    <div className="container">
      <div className="editor-page">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
            {isEditing ? 'Edit post' : 'New post'}
          </h1>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              className="btn btn-secondary"
              onClick={() => handleSave('draft')}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save draft'}
            </button>
            <button
              className="btn btn-primary"
              onClick={() => handleSave('published')}
              disabled={saving}
            >
              {saving ? 'Publishing...' : 'Publish'}
            </button>
          </div>
        </div>

        <div className="form-group">
          <input
            type="text"
            className="editor-title-input"
            placeholder="Your title here..."
            value={form.title}
            onChange={handleChange('title')}
          />
          {errors.title && <p className="form-error">{errors.title}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Excerpt (optional)</label>
          <input
            type="text"
            className="form-input"
            placeholder="A brief summary of your post..."
            value={form.excerpt}
            onChange={handleChange('excerpt')}
            maxLength={500}
          />
        </div>

        <div className="editor-row">
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={form.category}
              onChange={handleChange('category')}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            {errors.category && <p className="form-error">{errors.category}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Cover image URL (optional)</label>
            <input
              type="url"
              className="form-input"
              placeholder="https://example.com/image.jpg"
              value={form.coverImage}
              onChange={handleChange('coverImage')}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Tags (press Enter to add)</label>
          <div className="tag-input-container">
            {form.tags.map((tag) => (
              <span key={tag} className="tag-input-tag">
                #{tag}
                <button type="button" onClick={() => removeTag(tag)}>×</button>
              </span>
            ))}
            <input
              type="text"
              placeholder={form.tags.length < 10 ? 'Add a tag...' : 'Max 10 tags'}
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              disabled={form.tags.length >= 10}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Content</label>
          <textarea
            className={`form-textarea ${errors.content ? 'error' : ''}`}
            placeholder="Write your story..."
            value={form.content}
            onChange={handleChange('content')}
            style={{ minHeight: '400px', fontSize: '1rem', lineHeight: '1.85' }}
          />
          {errors.content && <p className="form-error">{errors.content}</p>}
          <p style={{ fontSize: '0.8125rem', color: 'var(--ink-faint)', marginTop: '0.4rem' }}>
            {form.content.split(/\s+/).filter(Boolean).length} words · ~{Math.max(1, Math.ceil(form.content.split(/\s+/).filter(Boolean).length / 200))} min read
          </p>
        </div>
      </div>
    </div>
  );
}
