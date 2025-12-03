import { Link, useNavigate } from 'react-router-dom';
import { LogOut, User, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Workflow } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white/90 backdrop-blur-md shadow-lg border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4 animate-float">
  <Workflow className="text-white" size={30} />
</div>

            <h1 className="text-2xl font-bold gradient-text">TaskFlow</h1>
          </Link>

          {/* Menu utilisateur */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-blue-50 to-purple-50 rounded-full">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-full">
                <User size={18} className="text-white" />
              </div>
              <span className="font-semibold text-gray-800">{user?.name}</span>
            </div>
            
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-full hover:bg-red-100 transition-all duration-300 font-medium group"
            >
              <LogOut size={18} className="group-hover:rotate-12 transition-transform duration-300" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;