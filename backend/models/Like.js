const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema(
  {
    blog: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Blog',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

likeSchema.index({ blog: 1, user: 1 }, { unique: true });

likeSchema.post('save', async function () {
  const Like = this.constructor;
  const count = await Like.countDocuments({ blog: this.blog });
  await mongoose.model('Blog').findByIdAndUpdate(this.blog, { likesCount: count });
});

likeSchema.post('findOneAndDelete', async function (doc) {
  if (doc) {
    const Like = mongoose.model('Like');
    const count = await Like.countDocuments({ blog: doc.blog });
    await mongoose.model('Blog').findByIdAndUpdate(doc.blog, { likesCount: count });
  }
});

module.exports = mongoose.model('Like', likeSchema);
