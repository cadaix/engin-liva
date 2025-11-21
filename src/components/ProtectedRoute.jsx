import { useEffect, useState } from 'react';
import { auth } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Firebase'in oturum durumunu dinle
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false); // Kontrol bitti, yüklemeyi durdur
    });

    return () => unsubscribe();
  }, []);

  if (loading) return <div className="text-center mt-10">Kontrol ediliyor...</div>;

  // Eğer kullanıcı yoksa Login'e git, varsa Çocuk bileşeni (Admin Sayfası) göster
  return user ? children : <Navigate to="/login" />;
};

export default ProtectedRoute;