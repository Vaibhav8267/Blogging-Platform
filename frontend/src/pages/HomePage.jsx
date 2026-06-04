import React, { useState, useEffect, useCallback } from 'react';
import { blogAPI } from '../services/api';
import BlogCard from '../components/BlogCard';

const CATEGORIES = [
  'All', 'Technology', 'Lifestyle', 'Travel', 'Food', 'Health',
  'Business', 'Science', 'Education', 'Entertainment', 'Other',
];

export default function HomePage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ pages: 1, total: 0 });

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 12 };
      if (search) params.search = search;
      if (category !== 'All') params.category = category;

      const { data } = await blogAPI.getAll(params);
      setBlogs(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load blogs');
    } finally {
      setLoading(false);
    }
  }, [page, search, category]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  useEffect(() => {
    setPage(1);
  }, [search, category]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
  };

  const handleLikeToggle = (blogId, liked, likesCount) => {
    setBlogs((prev) =>
      prev.map((b) =>
        b._id === blogId ? { ...b, isLiked: liked, likesCount } : b
      )
    );
  };

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1 className="hero-title">
            Stories worth <em>reading</em>
          </h1>
          <p className="hero-subtitle">
            Discover thoughtful articles from writers who care about craft.
            Explore ideas across technology, travel, food, and beyond.
          </p>
          <form onSubmit={handleSearch} className="search-bar-container">
            <div className="search-bar">
              <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                type="text"
                placeholder="Search articles..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              {searchInput && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => { setSearchInput(''); setSearch(''); }}
                >
                  Clear
                </button>
              )}
            </div>
          </form>
          <div className="filter-bar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`filter-chip ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="container">
        {search && (
          <p style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
            {pagination.total} result{pagination.total !== 1 ? 's' : ''} for "{search}"
            {category !== 'All' && ` in ${category}`}
          </p>
        )}

        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : error ? (
          <div className="empty-state">
            <p style={{ color: 'var(--danger)' }}>{error}</p>
            <button className="btn btn-secondary" onClick={fetchBlogs} style={{ marginTop: '1rem' }}>
              Try again
            </button>
          </div>
        ) : blogs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <h3>No articles found</h3>
            <p>Try adjusting your search or filter criteria.</p>
          </div>
        ) : (
          <>
            <div className="blog-grid">
              {blogs.map((blog) => (
                <BlogCard
                  key={blog._id}
                  blog={blog}
                  onLikeToggle={handleLikeToggle}
                />
              ))}
            </div>

            {pagination.pages > 1 && (
              <div className="pagination">
                <button
                  className="pagination-btn"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  ← Previous
                </button>
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    className={`pagination-btn ${page === p ? 'active' : ''}`}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  className="pagination-btn"
                  disabled={page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
