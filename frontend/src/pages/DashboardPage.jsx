import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { blogAPI } from '../services/api';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMyBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (filter !== 'all') params.status = filter;
      const { data } = await blogAPI.getMyBlogs(params);
      setBlogs(data.data);
    } catch (err) {
      toast.error('Failed to load your posts');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchMyBlogs();
  }, [fetchMyBlogs]);

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleting(true);
    try {
      await blogAPI.delete(deleteModal._id);
      setBlogs((prev) => prev.filter((b) => b._id !== deleteModal._id));
      toast.success('Blog deleted');
      setDeleteModal(null);
    } catch (err) {
      toast.error('Failed to delete blog');
    } finally {
      setDeleting(false);
    }
  };

  const publishedCount = blogs.filter((b) => b.status === 'published').length;
  const draftCount = blogs.filter((b) => b.status === 'draft').length;

  return (
    <div className="container">
      <div className="dashboard">
        <div className="dashboard-header">
          <h1 className="dashboard-title">My Posts</h1>
          <Link to="/editor" className="btn btn-primary">✦ New post</Link>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '0.75rem',
          marginBottom: '1.5rem',
        }}>
          <div style={{
            padding: '1rem 1.25rem',
            background: 'var(--paper)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--cream-darker)',
          }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--ink-faint)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.25rem' }}>Total</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 500 }}>{blogs.length}</p>
          </div>
          <div style={{
            padding: '1rem 1.25rem',
            background: 'var(--paper)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--cream-darker)',
          }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--ink-faint)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.25rem' }}>Published</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 500, color: 'var(--success)' }}>{publishedCount}</p>
          </div>
          <div style={{
            padding: '1rem 1.25rem',
            background: 'var(--paper)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--cream-darker)',
          }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--ink-faint)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.25rem' }}>Drafts</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 500, color: 'var(--warning)' }}>{draftCount}</p>
          </div>
        </div>

        <div className="dashboard-tabs">
          {[
            { key: 'all', label: 'All' },
            { key: 'published', label: 'Published' },
            { key: 'draft', label: 'Drafts' },
          ].map((tab) => (
            <button
              key={tab.key}
              className={`dashboard-tab ${filter === tab.key ? 'active' : ''}`}
              onClick={() => setFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : blogs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">✍️</div>
            <h3>
              {filter === 'all'
                ? 'No posts yet'
                : filter === 'draft'
                ? 'No drafts'
                : 'No published posts'}
            </h3>
            <p>Start writing your first article and share it with the world.</p>
            <Link to="/editor" className="btn btn-primary" style={{ marginTop: '1rem' }}>
              ✦ Write your first post
            </Link>
          </div>
        ) : (
          blogs.map((blog) => (
            <div key={blog._id} className="blog-list-item">
              <div className="blog-list-item-info">
                <h3 className="blog-list-item-title">{blog.title}</h3>
                <div className="blog-list-item-meta">
                  <span className={`status-badge ${blog.status}`}>{blog.status}</span>
                  <span>{blog.category}</span>
                  <span>·</span>
                  <span>{format(new Date(blog.updatedAt), 'MMM d, yyyy')}</span>
                  {blog.status === 'published' && (
                    <>
                      <span>·</span>
                      <span>♥ {blog.likesCount || 0}</span>
                      <span>💬 {blog.commentsCount || 0}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="blog-list-item-actions">
                {blog.status === 'published' && (
                  <Link
                    to={`/blog/${blog.slug}`}
                    className="btn btn-ghost btn-sm"
                  >
                    View
                  </Link>
                )}
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => navigate(`/editor/${blog._id}`)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => setDeleteModal(blog)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete confirmation modal */}
      {deleteModal && (
        <div className="modal-overlay" onClick={() => !deleting && setDeleteModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Delete post</h2>
            <p>
              Are you sure you want to delete "{deleteModal.title}"? This action
              cannot be undone and will also remove all comments and likes.
            </p>
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setDeleteModal(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="btn btn-accent"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
