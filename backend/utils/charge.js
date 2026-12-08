/**
 * Scenario charge rule:
 *   base = 50 + 20 * weightKg
 *   express multiplies by 1.5
 *   round to the nearest rupee
 * Example: 2 kg express = (50 + 40) * 1.5 = 135
 */
function computeCharge(weightKg, serviceType) {
  const weight = Number(weightKg);
  let charge = 50 + 20 * weight;
  if (serviceType === 'express') {
    charge *= 1.5;
  }
  return Math.round(charge);
}

function generateTrackingId() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SP${Date.now()}${rand}`;
}

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

module.exports = { computeCharge, generateTrackingId, STATUS_FLOW };
