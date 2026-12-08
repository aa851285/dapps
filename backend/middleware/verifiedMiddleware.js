export const requireVerified = (req, res, next) => {
  if (
    process.env.REQUIRE_ID_VERIFICATION === "true" &&
    req.user?.identityVerification?.status !== "verified"
  ) {
    return res.status(403).json({
      success: false,
      code: "VERIFICATION_REQUIRED",
      message: "Verify your ID to use this feature.",
    });
  }

  next();
};
