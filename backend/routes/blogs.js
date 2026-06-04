const express = require('express');
const { body } = require('express-validator');
const {
  getBlogs,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
  getMyBlogs,
  getCategories,
  getPopularTags,
} = require('../controllers/blogController');
const { getComments, addComment, deleteComment } = require('../controllers/commentController');
const { toggleLike, checkLike } = require('../controllers/likeController');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

const blogValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Content is required')
    .isLength({ min: 20 })
    .withMessage('Content must be at least 20 characters'),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isIn([
      'Technology', 'Lifestyle', 'Travel', 'Food', 'Health',
      'Business', 'Science', 'Education', 'Entertainment', 'Other',
    ])
    .withMessage('Invalid category'),
];

// Public routes
router.get('/categories/list', getCategories);
router.get('/tags/popular', getPopularTags);
router.get('/', optionalAuth, getBlogs);
router.get('/my/posts', protect, getMyBlogs);
router.get('/:slug', optionalAuth, getBlogBySlug);

// Protected routes
router.post('/', protect, blogValidation, createBlog);
router.put('/:id', protect, blogValidation, updateBlog);
router.delete('/:id', protect, deleteBlog);

// Comments
router.get('/:blogId/comments', getComments);
router.post(
  '/:blogId/comments',
  protect,
  [body('content').trim().notEmpty().withMessage('Comment cannot be empty').isLength({ max: 1000 })],
  addComment
);

// Likes
router.post('/:blogId/like', protect, toggleLike);
router.get('/:blogId/like', protect, checkLike);

// Comment deletion (separate base path)
router.delete('/comments/:id', protect, deleteComment);

module.exports = router;
