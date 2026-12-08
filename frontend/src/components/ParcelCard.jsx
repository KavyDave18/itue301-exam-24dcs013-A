const STATUS_COLOURS = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#7c3aed',
  delivered: '#16a34a',
  cancelled: '#6b7280'
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  const colour = STATUS_COLOURS[status] || '#6b7280';

  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <strong>{trackingId}</strong>
        <span className="status-pill" style={{ background: colour }}>
          {status}
        </span>
      </div>
      <p>
        Destination: <b>{destinationCity}</b>
      </p>
      <p>Weight: {weightKg} kg</p>
      <p>Service: {serviceType}</p>
      <p>Charge: ₹{charge}</p>
      <div className="parcel-card-tags">
        {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
      </div>
      {status === 'booked' && (
        <button type="button" className="btn danger" onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </article>
  );
}
