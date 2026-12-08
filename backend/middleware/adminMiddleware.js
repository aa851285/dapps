
export const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  if (
    req.user.role !== "admin" ||
    req.user.isActive !== true
  ) {
    return res.status(403).json({
      success: false,
      message: "Administrator access required.",
    });
  }

  next();
};
