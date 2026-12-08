export function computeCharge(weightKg, serviceType) {
  const weight = Number(weightKg);
  if (!weight || Number.isNaN(weight) || weight <= 0) return 0;
  let charge = 50 + 20 * weight;
  if (serviceType === 'express') {
    charge *= 1.5;
  }
  return Math.round(charge);
}
