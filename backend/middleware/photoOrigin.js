
export const requirePhotoOrigin = (req, res, next) => {
  const expectedOrigin = process.env.FRONTEND_URL;
  const origin = req.get("origin");

  if (!expectedOrigin || origin !== expectedOrigin) {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed.",
    });
  }

  next();
};
