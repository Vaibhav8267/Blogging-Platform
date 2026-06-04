const User = require('../models/User');
const AppError = require('../utils/AppError');

const protect = async (req, res, next) => {
  try {
    if (!req.session || !req.session.userId) {
      return next(new AppError('Not authorized — please log in', 401));
    }

    const user = await User.findById(req.session.userId);
    if (!user) {
      req.session.destroy();
      return next(new AppError('User no longer exists', 401));
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    if (req.session && req.session.userId) {
      req.user = await User.findById(req.session.userId);
    }
  } catch (err) {
    // Silently continue without auth
  }
  next();
};

module.exports = { protect, optionalAuth };
