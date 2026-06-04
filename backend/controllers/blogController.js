const { validationResult } = require('express-validator');
const Blog = require('../models/Blog');
const Like = require('../models/Like');
const Comment = require('../models/Comment');
const AppError = require('../utils/AppError');

//Get all published blogs with search/filter/pagination
//GET /api/blogs
exports.getBlogs = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      search,
      category,
      tag,
      sort = '-publishedAt',
      author,
    } = req.query;

    const query = { status: 'published' };

    if (search) {
      query.$text = { $search: search };
    }
    if (category) {
      query.category = category;
    }
    if (tag) {
      query.tags = { $in: Array.isArray(tag) ? tag : [tag] };
    }
    if (author) {
      query.author = author;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [blogs, total] = await Promise.all([
      Blog.find(query)
        .populate('author', 'name avatar')
        .sort(search ? { score: { $meta: 'textScore' }, ...parseSortString(sort) } : sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Blog.countDocuments(query),
    ]);

    // If user is authenticated, check which blogs they've liked
    let likedBlogIds = [];
    if (req.user) {
      const blogIds = blogs.map((b) => b._id);
      const likes = await Like.find({ user: req.user._id, blog: { $in: blogIds } });
      likedBlogIds = likes.map((l) => l.blog.toString());
    }

    const blogsWithLikeStatus = blogs.map((blog) => ({
      ...blog,
      isLiked: likedBlogIds.includes(blog._id.toString()),
    }));

    res.json({
      success: true,
      data: blogsWithLikeStatus,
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

//Get single blog by slug
//GET /api/blogs/:slug
exports.getBlogBySlug = async (req, res, next) => {
  try {
    const blog = await Blog.findOne({
      slug: req.params.slug,
      status: 'published',
    })
      .populate('author', 'name avatar bio')
      .lean();

    if (!blog) {
      return next(new AppError('Blog not found', 404));
    }

    let isLiked = false;
    if (req.user) {
      const like = await Like.findOne({ user: req.user._id, blog: blog._id });
      isLiked = !!like;
    }

    res.json({ success: true, data: { ...blog, isLiked } });
  } catch (error) {
    next(error);
  }
};

//Create blog
//POST /api/blogs
exports.createBlog = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new AppError(errors.array().map((e) => e.msg).join('. '), 400));
    }

    const { title, content, excerpt, category, tags, status, coverImage } = req.body;

    const blog = await Blog.create({
      title,
      content,
      excerpt,
      category,
      tags: tags || [],
      status: status || 'draft',
      coverImage: coverImage || '',
      author: req.user._id,
    });

    await blog.populate('author', 'name avatar');

    res.status(201).json({ success: true, data: blog });
  } catch (error) {
    next(error);
  }
};

//Update blog (owner only)
//PUT /api/blogs/:id
exports.updateBlog = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new AppError(errors.array().map((e) => e.msg).join('. '), 400));
    }

    let blog = await Blog.findById(req.params.id);
    if (!blog) {
      return next(new AppError('Blog not found', 404));
    }

    if (blog.author.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to update this blog', 403));
    }

    const allowedFields = ['title', 'content', 'excerpt', 'category', 'tags', 'status', 'coverImage'];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Handle publish date when status changes to published
    if (updates.status === 'published' && blog.status === 'draft') {
      updates.publishedAt = new Date();
    }

    Object.assign(blog, updates);
    await blog.save();
    await blog.populate('author', 'name avatar');

    res.json({ success: true, data: blog });
  } catch (error) {
    next(error);
  }
};

//Delete blog (owner only)
//DELETE /api/blogs/:id
exports.deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return next(new AppError('Blog not found', 404));
    }

    if (blog.author.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to delete this blog', 403));
    }

    // Cascade delete comments and likes
    await Promise.all([
      Comment.deleteMany({ blog: blog._id }),
      Like.deleteMany({ blog: blog._id }),
      blog.deleteOne(),
    ]);

    res.json({ success: true, message: 'Blog deleted successfully' });
  } catch (error) {
    next(error);
  }
};

//Get current user's blogs (drafts + published)
//GET /api/blogs/my/posts
exports.getMyBlogs = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = { author: req.user._id };
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [blogs, total] = await Promise.all([
      Blog.find(query)
        .populate('author', 'name avatar')
        .sort('-updatedAt')
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Blog.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: blogs,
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

//Get all categories with counts
//GET /api/blogs/categories/list
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Blog.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

//Get popular tags
//GET /api/blogs/tags/popular
exports.getPopularTags = async (req, res, next) => {
  try {
    const tags = await Blog.aggregate([
      { $match: { status: 'published' } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
    ]);

    res.json({ success: true, data: tags });
  } catch (error) {
    next(error);
  }
};

function parseSortString(sort) {
  const result = {};
  sort.split(',').forEach((field) => {
    if (field.startsWith('-')) {
      result[field.substring(1)] = -1;
    } else {
      result[field] = 1;
    }
  });
  return result;
}
