const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');
const { computeCharge, generateTrackingId, STATUS_FLOW } = require('../utils/charge');

async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;
    const service = serviceType || 'standard';

    const hub = await Hub.findById(originHubId);
    if (!hub || hub.isOperational === false) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist or is not operational.'
      });
    }

    const charge = computeCharge(weightKg, service);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity: String(destinationCity).trim(),
      weightKg: Number(weightKg),
      serviceType: service,
      charge,
      status: 'booked'
    });

    const customer = await Customer.findById(req.user.id);

    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : 'unknown'
    });

    return res.status(201).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
}

async function myParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({ success: true, parcels });
  } catch (err) {
    next(err);
  }
}

async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found.' });
    }

    if (String(parcel.customerId) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own parcel.' });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only parcels with status booked can be cancelled.'
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    return res.status(200).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found.' });
    }

    const nextStatus = req.body.status;
    const currentIndex = STATUS_FLOW.indexOf(parcel.status);
    const nextIndex = STATUS_FLOW.indexOf(nextStatus);

    if (currentIndex === -1 || nextIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Status can only move forward one step. Current: ${parcel.status}.`
      });
    }

    parcel.status = nextStatus;
    await parcel.save();
    return res.status(200).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
}

module.exports = { bookParcel, myParcels, cancelParcel, updateStatus };
