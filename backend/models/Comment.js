const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: [true, 'Comment content is required'],
      trim: true,
      minlength: [1, 'Comment cannot be empty'],
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
    blog: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Blog',
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

commentSchema.index({ blog: 1, createdAt: -1 });

commentSchema.post('save', async function () {
  const Comment = this.constructor;
  const count = await Comment.countDocuments({ blog: this.blog });
  await mongoose.model('Blog').findByIdAndUpdate(this.blog, { commentsCount: count });
});

commentSchema.post('findOneAndDelete', async function (doc) {
  if (doc) {
    const Comment = mongoose.model('Comment');
    const count = await Comment.countDocuments({ blog: doc.blog });
    await mongoose.model('Blog').findByIdAndUpdate(doc.blog, { commentsCount: count });
  }
});

module.exports = mongoose.model('Comment', commentSchema);
