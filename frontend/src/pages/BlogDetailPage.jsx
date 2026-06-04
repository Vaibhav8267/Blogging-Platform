import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { blogAPI, commentAPI, likeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function BlogDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [commentPage, setCommentPage] = useState(1);
  const [commentPagination, setCommentPagination] = useState({ pages: 1 });

  const fetchBlog = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await blogAPI.getBySlug(slug);
      setBlog(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Blog not found');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  const fetchComments = useCallback(async (blogId) => {
    try {
      const { data } = await commentAPI.getForBlog(blogId, { page: commentPage });
      setComments(data.data);
      setCommentPagination(data.pagination);
    } catch (err) {
      console.error('Failed to load comments');
    }
  }, [commentPage]);

  useEffect(() => {
    fetchBlog();
  }, [fetchBlog]);

  useEffect(() => {
    if (blog?._id) fetchComments(blog._id);
  }, [blog?._id, fetchComments]);

  const handleLike = async () => {
    if (!user) {
      toast('Sign in to like posts', { icon: '🔒' });
      return navigate('/login');
    }
    try {
      const { data } = await likeAPI.toggle(blog._id);
      setBlog((prev) => ({ ...prev, isLiked: data.liked, likesCount: data.likesCount }));
    } catch (err) {
      toast.error('Failed to update like');
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await commentAPI.create(blog._id, { content: commentText });
      setComments((prev) => [data.data, ...prev]);
      setBlog((prev) => ({ ...prev, commentsCount: (prev.commentsCount || 0) + 1 }));
      setCommentText('');
      toast.success('Comment posted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await commentAPI.delete(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      setBlog((prev) => ({ ...prev, commentsCount: Math.max(0, (prev.commentsCount || 1) - 1) }));
      toast.success('Comment deleted');
    } catch (err) {
      toast.error('Failed to delete comment');
    }
  };

  const getInitials = (name) =>
    name ? name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2) : '?';

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
  if (error) return (
    <div className="empty-state" style={{ minHeight: '60vh' }}>
      <h3>{error}</h3>
      <Link to="/" className="btn btn-secondary" style={{ marginTop: '1rem' }}>← Back to home</Link>
    </div>
  );
  if (!blog) return null;

  const isOwner = user && blog.author?._id === user._id;

  return (
    <div className="container">
      <article className="blog-detail content-narrow">
        <div className="blog-detail-header">
          <span className="blog-detail-category">{blog.category}</span>
          <h1 className="blog-detail-title">{blog.title}</h1>
          <div className="blog-detail-meta">
            <div className="blog-card-author">
              <div className="avatar">{getInitials(blog.author?.name)}</div>
              <span>{blog.author?.name}</span>
            </div>
            <span>·</span>
            <span>
              {blog.publishedAt
                ? format(new Date(blog.publishedAt), 'MMMM d, yyyy')
                : format(new Date(blog.createdAt), 'MMMM d, yyyy')}
            </span>
            <span>·</span>
            <span>{blog.readTime} min read</span>
          </div>
        </div>

        {blog.coverImage && (
          <img src={blog.coverImage} alt={blog.title} className="blog-detail-cover" />
        )}

        <div className="blog-detail-content">
          {blog.content.split('\n').map((paragraph, i) => (
            paragraph.trim() ? <p key={i}>{paragraph}</p> : null
          ))}
        </div>

        {blog.tags?.length > 0 && (
          <div className="blog-detail-tags">
            {blog.tags.map((tag) => (
              <span key={tag} className="tag">#{tag}</span>
            ))}
          </div>
        )}

        <div className="blog-detail-actions">
          <button
            className={`btn ${blog.isLiked ? 'btn-accent' : 'btn-secondary'}`}
            onClick={handleLike}
          >
            {blog.isLiked ? '♥ Liked' : '♡ Like'} · {blog.likesCount || 0}
          </button>
          <span className="stat-item" style={{ fontSize: '0.9rem' }}>
            💬 {blog.commentsCount || 0} comments
          </span>
          {isOwner && (
            <Link
              to={`/editor/${blog._id}`}
              className="btn btn-ghost btn-sm"
              style={{ marginLeft: 'auto' }}
            >
              ✎ Edit
            </Link>
          )}
        </div>

        {blog.author?.bio && (
          <div className="author-card">
            <div className="avatar avatar-lg">{getInitials(blog.author?.name)}</div>
            <div className="author-info">
              <h3>{blog.author?.name}</h3>
              <p>{blog.author?.bio}</p>
            </div>
          </div>
        )}

        {/* COMMENTS */}
        <section className="comments-section">
          <h2 className="comments-title">
            Comments ({blog.commentsCount || 0})
          </h2>

          {user ? (
            <form className="comment-form" onSubmit={handleComment}>
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Share your thoughts..."
                maxLength={1000}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={!commentText.trim() || submitting}
                >
                  {submitting ? 'Posting...' : 'Post comment'}
                </button>
              </div>
            </form>
          ) : (
            <div style={{
              padding: '1.25rem',
              background: 'var(--cream-dark)',
              borderRadius: 'var(--radius-md)',
              textAlign: 'center',
              marginBottom: '1.5rem',
              fontSize: '0.9rem',
              color: 'var(--ink-muted)'
            }}>
              <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 500 }}>Sign in</Link> to join the conversation.
            </div>
          )}

          {comments.length === 0 ? (
            <p style={{ color: 'var(--ink-faint)', textAlign: 'center', padding: '2rem 0', fontSize: '0.9rem' }}>
              No comments yet. Be the first to share your thoughts.
            </p>
          ) : (
            comments.map((comment) => (
              <div key={comment._id} className="comment-item">
                <div className="comment-header">
                  <div className="comment-author">
                    <div className="avatar" style={{ width: 24, height: 24, fontSize: '0.6rem' }}>
                      {getInitials(comment.author?.name)}
                    </div>
                    <span className="comment-author-name">{comment.author?.name}</span>
                    <span className="comment-date">
                      {format(new Date(comment.createdAt), 'MMM d, yyyy · h:mm a')}
                    </span>
                  </div>
                  {user && (comment.author?._id === user._id || isOwner) && (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteComment(comment._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
                <p className="comment-content">{comment.content}</p>
              </div>
            ))
          )}

          {commentPagination.pages > 1 && (
            <div className="pagination" style={{ marginTop: '1rem' }}>
              {Array.from({ length: commentPagination.pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  className={`pagination-btn ${commentPage === p ? 'active' : ''}`}
                  onClick={() => setCommentPage(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </section>
      </article>
    </div>
  );
}
