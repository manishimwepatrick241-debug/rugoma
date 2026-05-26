
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate  = useNavigate();
  const username  = localStorage.getItem('username');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/login');
  };

  return (
    <nav className="bg-blue-700 text-white px-6 py-3 flex flex-wrap items-center justify-between shadow-md">
     
      <span className="font-bold text-lg tracking-wide"></span>

      
      <div className="flex flex-wrap gap-3 text-sm font-medium">
        <Link to="/dashboard"  className="hover:text-blue-200 transition">Dashboard</Link>
        <Link to="/products"   className="hover:text-blue-200 transition">Products</Link>
        <Link to="/incoming"   className="hover:text-blue-200 transition">Incoming</Link>
        <Link to="/outgoing"   className="hover:text-blue-200 transition">Outgoing</Link>
        <Link to="/reports"    className="hover:text-blue-200 transition">Reports</Link>
      </div>

   
      <div className="flex items-center gap-3 text-sm">
        <span className="opacity-80">👤 {username}</span>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded transition"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
