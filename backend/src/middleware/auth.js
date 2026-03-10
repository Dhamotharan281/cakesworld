import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Protect routes - verify JWT
export const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized - no token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password').populate('branchId', 'name location isActive');

    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// RBAC - Allow specific roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.roleDisplay}' is not authorized to access this resource`,
      });
    }
    next();
  };
};

// Branch isolation - ensure user can only access their branch data
export const branchIsolation = (req, res, next) => {
  const { role, branchId } = req.user;

  // Super admin bypasses all branch checks
  if (role === 'super_admin') return next();

  // Branch-level roles must have a branchId
  if (!branchId) {
    return res.status(403).json({ success: false, message: 'No branch assigned to this user' });
  }

  // Inject branch filter into request for controllers
  req.userBranchId = branchId._id || branchId;
  next();
};

// Generate JWT Token
export const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// Optional auth (for public routes that can be enhanced if logged in)
export const optionalAuth = async (req, _res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    }
  } catch (_e) {
    // Ignore - optional
  }
  next();
};
