import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { computeCharge } from '../utils/charge.js';

export default function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const estimate = computeCharge(weightKg, serviceType);

  useEffect(() => {
    api('/hubs').then(({ ok, data }) => {
      if (ok) {
        setHubs(data.hubs || []);
      }
    });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const { ok, data } = await api('/parcels', {
        method: 'POST',
        token,
        body: { originHubId, destinationCity, weightKg: Number(weightKg), serviceType }
      });
      if (!ok) {
        setError(data.message || 'Booking failed.');
        return;
      }
      setMessage(`Booked. Tracking ID: ${data.parcel.trackingId}`);
      setDestinationCity('');
      setWeightKg('');
    } catch {
      setError('Network error.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page narrow">
      <h1>Book a parcel</h1>
      <form className="card form" onSubmit={submit}>
        <label>
          Origin hub
          <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
            <option value="">Select hub</option>
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                {hub.name} · {hub.city} {hub.isOperational ? '' : '(closed)'}
              </option>
            ))}
          </select>
        </label>
        <label>
          Destination city
          <input value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} required />
        </label>
        <label>
          Weight (kg)
          <input
            type="number"
            min="0.1"
            max="30"
            step="0.1"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
          />
        </label>
        <label>
          Service type
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
            <option value="standard">standard</option>
            <option value="express">express</option>
          </select>
        </label>
        <p className="estimate">Estimated charge: ₹{estimate || '—'}</p>
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}
        <button className="btn primary" type="submit" disabled={busy}>
          {busy ? 'Booking…' : 'Confirm booking'}
        </button>
      </form>
    </main>
  );
}
