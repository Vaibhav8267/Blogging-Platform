const Like = require('../models/Like');
const Blog = require('../models/Blog');
const AppError = require('../utils/AppError');

// Toggle like on a blog
// POST /api/blogs/:blogId/like
exports.toggleLike = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.blogId);
    if (!blog) {
      return next(new AppError('Blog not found', 404));
    }
    if (blog.status !== 'published') {
      return next(new AppError('Cannot like unpublished blogs', 400));
    }

    const existingLike = await Like.findOne({
      blog: req.params.blogId,
      user: req.user._id,
    });

    if (existingLike) {
      await Like.findOneAndDelete({ _id: existingLike._id });
      const updatedBlog = await Blog.findById(req.params.blogId).select('likesCount');
      return res.json({
        success: true,
        liked: false,
        likesCount: updatedBlog.likesCount,
      });
    }

    await Like.create({
      blog: req.params.blogId,
      user: req.user._id,
    });

    const updatedBlog = await Blog.findById(req.params.blogId).select('likesCount');

    res.status(201).json({
      success: true,
      liked: true,
      likesCount: updatedBlog.likesCount,
    });
  } catch (error) {
    next(error);
  }
};

// Check if user liked a blog
//  GET /api/blogs/:blogId/like
exports.checkLike = async (req, res, next) => {
  try {
    const like = await Like.findOne({
      blog: req.params.blogId,
      user: req.user._id,
    });

    res.json({ success: true, liked: !!like });
  } catch (error) {
    next(error);
  }
};
