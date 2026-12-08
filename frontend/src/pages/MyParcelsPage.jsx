import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import ParcelCard from '../components/ParcelCard.jsx';

const FILTERS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const { ok, status, data } = await api('/parcels/my', { token });
        if (status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!ok) {
          if (!cancelled) setError('Unable to load your parcels. Please try again.');
          return;
        }
        if (!cancelled) setParcels(data.parcels || []);
      } catch {
        if (!cancelled) setError('Unable to load your parcels. Please try again.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [token, logout, navigate]);

  const visible = parcels.filter((p) => (filter === 'All' ? true : p.status === filter));

  const onCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;
    const { ok, status, data } = await api(`/parcels/${target._id}/cancel`, {
      method: 'PATCH',
      token
    });
    if (status === 401) {
      logout();
      navigate('/');
      return;
    }
    if (!ok) {
      setError(data.message || 'Cancel failed.');
      return;
    }
    setParcels((prev) => prev.map((p) => (p._id === data.parcel._id ? data.parcel : p)));
  };

  return (
    <main className="page">
      <div className="page-head">
        <h1>My parcels</h1>
        <label className="filter">
          Status
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {FILTERS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>
      {loading && <p className="muted">Loading your parcels…</p>}
      {!loading && error && <p className="error">{error}</p>}
      {!loading && !error && visible.length === 0 && <p className="muted">No parcels in this filter.</p>}
      <section className="grid">
        {visible.map((parcel) => (
          <ParcelCard
            key={parcel._id}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={onCancel}
          />
        ))}
      </section>
    </main>
  );
}
