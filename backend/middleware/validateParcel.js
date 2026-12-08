const ALLOWED_SERVICE = ['standard', 'express'];

function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (!destinationCity || String(destinationCity).trim() === '') {
    return res.status(400).json({ success: false, message: 'destinationCity cannot be empty.' });
  }

  if (weightKg === undefined || weightKg === null || Number.isNaN(Number(weightKg))) {
    return res.status(400).json({ success: false, message: 'weightKg must be a number.' });
  }

  if (serviceType && !ALLOWED_SERVICE.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'serviceType must be standard or express.'
    });
  }

  next();
}

module.exports = validateParcel;
