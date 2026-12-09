import { AGE_RESTRICTION, meetsMinimumAge } from "../utils/memberAge.js";

export const requireMinimumAge = (req, res, next) => {
  if (!meetsMinimumAge(req.user?.dateOfBirth)) {
    return res.status(403).json(AGE_RESTRICTION);
  }

  next();
};
