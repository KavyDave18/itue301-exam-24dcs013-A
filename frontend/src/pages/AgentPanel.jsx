import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function AgentPanel() {
  const { token } = useAuth();
  const [parcelId, setParcelId] = useState('');
  const [status, setStatus] = useState('in-transit');
  const [hubs, setHubs] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/hubs').then(({ data }) => setHubs(data.hubs || []));
  }, []);

  const updateStatus = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const { ok, data } = await api(`/parcels/${parcelId}/status`, {
      method: 'PATCH',
      token,
      body: { status }
    });
    if (!ok) {
      setError(data.message || 'Status update failed.');
      return;
    }
    setMessage(`${data.parcel.trackingId} is now ${data.parcel.status}`);
  };

  const toggleHub = async (id) => {
    setError('');
    const { ok, data } = await api(`/hubs/${id}`, { method: 'PATCH', token });
    if (!ok) {
      setError(data.message || 'Hub update failed.');
      return;
    }
    setHubs((prev) => prev.map((h) => (h._id === data.hub._id ? data.hub : h)));
  };

  return (
    <main className="page">
      <h1>Agent panel</h1>
      <p className="muted">Placeholder for status updates. Moves only one step forward in the delivery flow.</p>
      <form className="card form" onSubmit={updateStatus}>
        <label>
          Parcel MongoDB _id
          <input value={parcelId} onChange={(e) => setParcelId(e.target.value)} required />
        </label>
        <label>
          Next status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="in-transit">in-transit</option>
            <option value="out-for-delivery">out-for-delivery</option>
            <option value="delivered">delivered</option>
          </select>
        </label>
        <button className="btn primary" type="submit">
          Update status
        </button>
      </form>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}
      <h2>Hubs</h2>
      <ul className="hub-list">
        {hubs.map((hub) => (
          <li key={hub._id}>
            {hub.name} · {hub.city} · {hub.isOperational ? 'operational' : 'closed'}
            <button type="button" className="btn ghost" onClick={() => toggleHub(hub._id)}>
              Toggle
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
