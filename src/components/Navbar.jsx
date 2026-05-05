import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <nav className="bg-indigo-600 text-white px-6 py-4 flex justify-between items-center shadow-lg">
            <Link to="/projects" className="text-xl font-bold tracking-wide flex items-center gap-2">
                🗂 TaskManager
            </Link>
            <div className="flex items-center gap-4">
        <span className="text-sm bg-indigo-700 px-3 py-1 rounded-full">
          👤 {user.name}
        </span>
                <button
                    onClick={handleLogout}
                    className="bg-white text-indigo-600 px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-indigo-50 transition"
                >
                    Logout
                </button>
            </div>
        </nav>
    );
}