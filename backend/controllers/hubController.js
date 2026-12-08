const Hub = require('../models/Hub');
const { hubCache, HUBS_KEY } = require('../cache/hubCache');

async function listHubs(req, res, next) {
  try {
    const cached = hubCache.get(HUBS_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, hubs: cached });
    }

    const hubs = await Hub.find().sort({ city: 1 });
    hubCache.set(HUBS_KEY, hubs);
    res.set('X-Cache', 'MISS');
    return res.status(200).json({ success: true, hubs });
  } catch (err) {
    next(err);
  }
}

async function toggleHub(req, res, next) {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({ success: false, message: 'Hub not found.' });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();
    hubCache.del(HUBS_KEY);

    return res.status(200).json({ success: true, hub });
  } catch (err) {
    next(err);
  }
}

module.exports = { listHubs, toggleHub };
