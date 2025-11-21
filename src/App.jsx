import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast'; // EKLENDİ

import Navbar from './components/Navbar';
import Home from './pages/Home';
import Admin from './pages/Admin';
import CarDetail from './pages/CarDetail';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      {/* Bildirimlerin çıkacağı yer */}
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <div className="container mx-auto flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
            <Route path="/car/:id" element={<CarDetail />} />
          </Routes>
        </div>
        <footer className="bg-slate-900 text-white text-center p-4 mt-8">
          <p>&copy; 2025 Engin Liva Galeri. Tüm hakları saklıdır.</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;