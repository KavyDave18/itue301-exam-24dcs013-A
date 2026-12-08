const parcelEvents = require('../events/parcelEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

parcelEvents.on('parcel-booked', async (payload) => {
  try {
    const startedAt = new Date().toISOString();
    console.log(`[NOTIFY] start ${startedAt} tracking=${payload.trackingId} dest=${payload.destinationCity} email=${payload.email}`);
    await delay(2000);
    const doneAt = new Date().toISOString();
    console.log(`[NOTIFY] done ${doneAt} SMS simulated for ${payload.trackingId}`);
  } catch (err) {
    console.error('[NOTIFY] failed', err.message);
  }
});
