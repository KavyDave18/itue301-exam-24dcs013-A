import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();

  return (
    <header className="nav">
      <Link to={token ? '/my-parcels' : '/'} className="brand">
        SwiftParcel
      </Link>
      <nav className="nav-links">
        {!token && (
          <NavLink to="/" end>
            Login
          </NavLink>
        )}
        {token && (
          <>
            <NavLink to="/book">Book parcel</NavLink>
            <NavLink to="/my-parcels">My parcels</NavLink>
            {role === 'agent' && <NavLink to="/agent">Agent panel</NavLink>}
          </>
        )}
      </nav>
      {token && (
        <div className="nav-user">
          <span>
            {customer?.name} · {role}
          </span>
          <button type="button" className="btn ghost" onClick={logout}>
            Logout
          </button>
        </div>
      )}
    </header>
  );
}
