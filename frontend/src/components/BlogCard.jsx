import React from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { likeAPI } from '../services/api';

export default function BlogCard({ blog, onLikeToggle }) {
  const { user } = useAuth();

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    try {
      const { data } = await likeAPI.toggle(blog._id);
      if (onLikeToggle) onLikeToggle(blog._id, data.liked, data.likesCount);
    } catch (err) {
      console.error('Like error:', err);
    }
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  };

  const placeholderColors = [
    '#c8553d', '#4a7c96', '#3d7c47', '#b8860b', '#8b5cf6',
    '#d97706', '#0891b2', '#be185d'
  ];
  const colorIdx = blog.title.length % placeholderColors.length;

  return (
    <Link to={`/blog/${blog.slug}`} style={{ textDecoration: 'none' }}>
      <article className="blog-card">
        {blog.coverImage ? (
          <img
            src={blog.coverImage}
            alt={blog.title}
            className="blog-card-image"
            loading="lazy"
          />
        ) : (
          <div
            className="blog-card-image"
            style={{
              background: `linear-gradient(135deg, ${placeholderColors[colorIdx]}22, ${placeholderColors[colorIdx]}11)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-display)',
              fontSize: '2rem',
              color: placeholderColors[colorIdx] + '55',
            }}
          >
            {blog.title.charAt(0)}
          </div>
        )}
        <div className="blog-card-body">
          <div className="blog-card-meta">
            <span className="blog-card-category">{blog.category}</span>
            <span className="blog-card-dot" />
            <span className="blog-card-date">
              {blog.publishedAt
                ? format(new Date(blog.publishedAt), 'MMM d, yyyy')
                : format(new Date(blog.createdAt), 'MMM d, yyyy')}
            </span>
            <span className="blog-card-dot" />
            <span className="blog-card-date">{blog.readTime} min read</span>
          </div>
          <h2 className="blog-card-title">{blog.title}</h2>
          <p className="blog-card-excerpt">{blog.excerpt}</p>
          <div className="blog-card-footer">
            <div className="blog-card-author">
              <div className="avatar">{getInitials(blog.author?.name)}</div>
              <span className="blog-card-author-name">{blog.author?.name}</span>
            </div>
            <div className="blog-card-stats">
              <button
                className={`like-btn ${blog.isLiked ? 'liked' : ''}`}
                onClick={handleLike}
                title={user ? 'Like' : 'Sign in to like'}
              >
                {blog.isLiked ? '♥' : '♡'} {blog.likesCount || 0}
              </button>
              <span className="stat-item">💬 {blog.commentsCount || 0}</span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
