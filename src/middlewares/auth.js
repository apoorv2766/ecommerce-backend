import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const requireAuth = (role = null) => {
  return async (req, res, next) => {
    try {
      const auth = req.headers.authorization;
      if (!auth || !auth.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const token = auth.split(' ')[1];
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.id).select('-password');
      if (!user) return res.status(401).json({ message: 'User not found' });
      if (role && user.role !== role) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      req.user = user;
      next();
    } catch (err) {
      next(err);
    }
  };
};
