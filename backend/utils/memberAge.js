export const MINIMUM_AGE = 30;
export const AGE_RESTRICTION = {
  success: false,
  code: "AGE_RESTRICTION",
  message: `You must be at least ${MINIMUM_AGE} years old to use LastLink dating features.`,
};

export function calculateAge(dateOfBirth, now = new Date()) {
  if (!dateOfBirth) return null;

  const birth = new Date(dateOfBirth);
  if (Number.isNaN(birth.getTime())) return null;

  let age = now.getUTCFullYear() - birth.getUTCFullYear();
  const month = now.getUTCMonth() - birth.getUTCMonth();
  if (month < 0 || (month === 0 && now.getUTCDate() < birth.getUTCDate())) {
    age--;
  }
  return age;
}

export function meetsMinimumAge(dateOfBirth, now) {
  return (calculateAge(dateOfBirth, now) ?? -1) >= MINIMUM_AGE;
}
