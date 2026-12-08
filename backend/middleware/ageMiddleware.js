
export const requireAge21 = (req, res, next) => {
  const dob = req.user?.dateOfBirth;

  if (!dob) {
    return res.status(403).json({
      success: false,
      code: "AGE_RESTRICTION",
      message: "LastLink membership requires age 21+.",
    });
  }

  const birth = new Date(dob);
  const now = new Date();

  if (Number.isNaN(birth.getTime())) {
    return res.status(403).json({
      success: false,
      code: "AGE_RESTRICTION",
      message: "Unable to verify age eligibility.",
    });
  }

  let age =
    now.getUTCFullYear() -
    birth.getUTCFullYear();

  const birthdayPassed =
    now.getUTCMonth() > birth.getUTCMonth() ||
    (
      now.getUTCMonth() === birth.getUTCMonth() &&
      now.getUTCDate() >= birth.getUTCDate()
    );

  if (!birthdayPassed) age--;

  if (age < 21) {
    return res.status(403).json({
      success: false,
      code: "AGE_RESTRICTION",
      message:
        "You must be at least 21 years old to use LastLink dating features.",
    });
  }

  next();
};
