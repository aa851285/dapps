
const KM_PER_MILE = 1.609344;

export function milesToKm(miles) {
  return Math.round(
    Number(miles) * KM_PER_MILE
  );
}

export function kmToMiles(km) {
  return Math.round(
    Number(km) / KM_PER_MILE
  );
}

export function formatMiles(km) {
  return `${kmToMiles(km)} miles`;
}
