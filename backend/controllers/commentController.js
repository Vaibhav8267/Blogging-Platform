const { validationResult } = require('express-validator');
const Comment = require('../models/Comment');
const Blog = require('../models/Blog');
const AppError = require('../utils/AppError');

//   Get comments for a blog
//   GET /api/blogs/:blogId/comments
exports.getComments = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [comments, total] = await Promise.all([
      Comment.find({ blog: req.params.blogId })
        .populate('author', 'name avatar')
        .sort('-createdAt')
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Comment.countDocuments({ blog: req.params.blogId }),
    ]);

    res.json({
      success: true,
      data: comments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

//    Add comment to a blog
//  POST /api/blogs/:blogId/comments
exports.addComment = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new AppError(errors.array().map((e) => e.msg).join('. '), 400));
    }

    const blog = await Blog.findById(req.params.blogId);
    if (!blog) {
      return next(new AppError('Blog not found', 404));
    }
    if (blog.status !== 'published') {
      return next(new AppError('Cannot comment on unpublished blogs', 400));
    }

    const comment = await Comment.create({
      content: req.body.content,
      blog: req.params.blogId,
      author: req.user._id,
    });

    await comment.populate('author', 'name avatar');

    res.status(201).json({ success: true, data: comment });
  } catch (error) {
    next(error);
  }
};

//   Delete comment (owner only)
//  DELETE /api/comments/:id
exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return next(new AppError('Comment not found', 404));
    }

    // Allow comment author or blog author to delete
    const blog = await Blog.findById(comment.blog);
    const isCommentAuthor = comment.author.toString() === req.user._id.toString();
    const isBlogAuthor = blog && blog.author.toString() === req.user._id.toString();

    if (!isCommentAuthor && !isBlogAuthor) {
      return next(new AppError('Not authorized to delete this comment', 403));
    }

    await Comment.findOneAndDelete({ _id: req.params.id });

    res.json({ success: true, message: 'Comment deleted' });
  } catch (error) {
    next(error);
  }
};
