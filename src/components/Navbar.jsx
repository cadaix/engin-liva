import { Link } from 'react-router-dom';
import { FaCar } from 'react-icons/fa'; // İkon kullanımı

const Navbar = () => {
  return (
    <nav className="bg-slate-900 text-white shadow-lg">
      <div className="container mx-auto p-4 flex justify-between items-center">
        
        {/* Logo Kısmı */}
        <Link to="/" className="flex items-center gap-2 text-xl font-bold hover:text-gray-300 transition">
          <FaCar className="text-yellow-500" />
          <span>Engin Liva</span>
        </Link>

        {/* Linkler */}
        <div className="flex gap-4">
          <Link to="/" className="hover:text-yellow-400 transition">Ana Sayfa</Link>
          <Link to="/admin" className="bg-yellow-600 px-4 py-1 rounded text-black font-semibold hover:bg-yellow-500 transition">
            Admin
          </Link>
        </div>

      </div>
    </nav>
  );
};

export default Navbar;