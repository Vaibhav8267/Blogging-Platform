# Inkwell — MERN Blogging Platform

A full-featured, lightweight blogging platform built with the **MERN stack** (MongoDB, Express, React, Node.js). Inkwell provides a clean editorial reading experience where users can create, edit, publish, and discover blog posts with rich interactions.

---

## Features

### For Readers
- Browse published articles with a responsive card grid
- Full-text search across titles, content, and tags
- Filter by category (Technology, Travel, Food, etc.)
- Like and comment on articles
- Clean, distraction-free reading experience
- Pagination for content discovery

### For Authors
- Rich blog editor with live word count and read time
- Save as draft or publish immediately
- Add cover images, categories, and tags (up to 10)
- Dashboard to manage all posts (drafts & published)
- Edit or delete owned content
- Auto-generated URL slugs and excerpts

### Backend & API
- RESTful API with Express.js
- JWT authentication with secure token handling
- Input validation with express-validator
- Ownership-based permissions (edit/delete own content only)
- Cascading deletes (blog deletion removes comments & likes)
- Text search indexes for efficient querying
- Category and tag aggregation endpoints
- Proper error handling with custom error classes
- Like toggle (one like per user per blog, enforced at DB level)
- Comment count and like count auto-sync via Mongoose hooks

---

## Tech Stack

| Layer      | Technology                                    |
|------------|-----------------------------------------------|
| Frontend   | React 18, React Router 6, Axios, date-fns    |
| Backend    | Node.js, Express 4, express-validator         |
| Database   | MongoDB with Mongoose ODM                     |
| Auth       | JWT (jsonwebtoken + bcryptjs)                 |
| Styling    | Custom CSS (no framework — editorial design)  |
| Toasts     | react-hot-toast                               |

---

## Project Structure

```
blog-platform/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Register, login, profile
│   │   ├── blogController.js     # CRUD, search, filter, pagination
│   │   ├── commentController.js  # Add, list, delete comments
│   │   └── likeController.js     # Toggle like, check status
│   ├── middleware/
│   │   ├── auth.js               # JWT protect + optional auth
│   │   └── errorHandler.js       # Global error handler
│   ├── models/
│   │   ├── User.js               # User with password hashing
│   │   ├── Blog.js               # Blog with slug, indexes, virtuals
│   │   ├── Comment.js            # Comment with auto count sync
│   │   └── Like.js               # Like with unique constraint
│   ├── routes/
│   │   ├── auth.js               # Auth routes with validation
│   │   └── blogs.js              # Blog, comment, like routes
│   ├── utils/
│   │   ├── AppError.js           # Custom error class
│   │   └── seed.js               # Database seeder
│   ├── .env                      # Environment variables
│   ├── package.json
│   └── server.js                 # Express app entry point
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── BlogCard.js       # Blog card with like toggle
│   │   │   ├── Navbar.js         # Navigation bar
│   │   │   └── ProtectedRoute.js # Auth guard
│   │   ├── context/
│   │   │   └── AuthContext.js    # Auth state management
│   │   ├── pages/
│   │   │   ├── HomePage.js       # Discovery with search/filter
│   │   │   ├── BlogDetailPage.js # Full article + comments
│   │   │   ├── EditorPage.js     # Create/edit blog
│   │   │   ├── DashboardPage.js  # Manage user's posts
│   │   │   ├── LoginPage.js      # Login form
│   │   │   └── RegisterPage.js   # Registration form
│   │   ├── services/
│   │   │   └── api.js            # Axios API service layer
│   │   ├── styles/
│   │   │   └── index.css         # Global styles
│   │   ├── App.js                # Root component with routes
│   │   └── index.js              # React entry point
│   └── package.json
├── package.json                  # Root scripts
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+ and npm
- **MongoDB** running locally or a MongoDB Atlas connection string

### 1. Clone and install

```bash
cd blog-platform
npm run install:all
```

Or install each separately:

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/inkwell_blog
JWT_SECRET=change_this_to_a_secure_random_string
JWT_EXPIRE=30d
NODE_ENV=development
```

### 3. Seed the database (optional)

```bash
cd backend
node utils/seed.js
```

This creates 3 demo users, 8 blog posts (7 published + 1 draft), comments, and likes.

**Demo accounts:**
| Email               | Password      |
|---------------------|---------------|
| aria@example.com    | password123   |
| marcus@example.com  | password123   |
| lina@example.com    | password123   |

### 4. Run the application

From the root directory:

```bash
# Run both backend and frontend concurrently
npm run dev

# Or run separately:
npm run dev:backend    # Backend on port 5000
npm run dev:frontend   # Frontend on port 3000
```

The frontend proxies API requests to `localhost:5000` via the `proxy` field in `frontend/package.json`.

---

## API Reference

### Authentication
| Method | Endpoint              | Auth | Description          |
|--------|-----------------------|------|----------------------|
| POST   | `/api/auth/register`  | No   | Register new user    |
| POST   | `/api/auth/login`     | No   | Login                |
| GET    | `/api/auth/me`        | Yes  | Get current profile  |
| PUT    | `/api/auth/profile`   | Yes  | Update profile       |
| GET    | `/api/auth/users/:id` | No   | Get public profile   |

### Blogs
| Method | Endpoint                   | Auth     | Description                    |
|--------|----------------------------|----------|--------------------------------|
| GET    | `/api/blogs`               | Optional | List published blogs           |
| GET    | `/api/blogs/my/posts`      | Yes      | Get user's own blogs           |
| GET    | `/api/blogs/:slug`         | Optional | Get single blog by slug        |
| POST   | `/api/blogs`               | Yes      | Create blog                    |
| PUT    | `/api/blogs/:id`           | Yes      | Update blog (owner only)       |
| DELETE | `/api/blogs/:id`           | Yes      | Delete blog (owner only)       |
| GET    | `/api/blogs/categories/list` | No     | Get categories with counts     |
| GET    | `/api/blogs/tags/popular`  | No       | Get popular tags               |

**Query parameters for `GET /api/blogs`:**
- `search` — Full-text search
- `category` — Filter by category
- `tag` — Filter by tag
- `author` — Filter by author ID
- `sort` — Sort field (default: `-publishedAt`)
- `page` — Page number (default: 1)
- `limit` — Items per page (default: 12)

### Comments
| Method | Endpoint                          | Auth | Description          |
|--------|-----------------------------------|------|----------------------|
| GET    | `/api/blogs/:blogId/comments`     | No   | List blog comments   |
| POST   | `/api/blogs/:blogId/comments`     | Yes  | Add comment          |
| DELETE | `/api/blogs/comments/:id`         | Yes  | Delete comment       |

### Likes
| Method | Endpoint                     | Auth | Description          |
|--------|------------------------------|------|----------------------|
| POST   | `/api/blogs/:blogId/like`    | Yes  | Toggle like          |
| GET    | `/api/blogs/:blogId/like`    | Yes  | Check like status    |

---

## Architecture Decisions

1. **Mongoose hooks** for auto-syncing `likesCount` and `commentsCount` on Blog documents — keeps read queries fast without extra aggregation.

2. **Unique compound index** on `Like(blog, user)` enforces one-like-per-user at the database level.

3. **Text indexes** on Blog title, content, and tags for efficient full-text search.

4. **Optional auth middleware** lets public endpoints return personalized data (like status) for logged-in users without requiring auth.

5. **Slug generation** with timestamp suffix ensures uniqueness even for duplicate titles.

6. **Cascading deletes** — deleting a blog removes all associated comments and likes in a single transaction.

7. **Frontend state sync** — after likes, comments, or CRUD operations, the UI updates immediately without requiring a full refetch.

---

## Production Deployment

```bash
# Build frontend
cd frontend && npm run build

# Set env
NODE_ENV=production

# Start server (serves React build)
cd ../backend && npm start
```

The Express server serves the React build in production mode.
