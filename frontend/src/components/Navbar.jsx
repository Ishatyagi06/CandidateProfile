import { Link, useLocation } from 'react-router-dom';
import { UserPlus, Users, Search, Target } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <Target className="brand-icon" />
        Candidate Match
      </Link>
      <div className="nav-links">
        <Link to="/" className={`nav-link ${isActive('/')}`}>
          <UserPlus size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
          Add Candidate
        </Link>
        <Link to="/candidates" className={`nav-link ${isActive('/candidates')}`}>
          <Users size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
          All Candidates
        </Link>
        <Link to="/shortlist" className={`nav-link ${isActive('/shortlist')}`}>
          <Search size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
          Find Match
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
