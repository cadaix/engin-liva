import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Link } from 'react-router-dom';
import { FaGasPump, FaCalendarAlt, FaSearch } from 'react-icons/fa';

const Home = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtreleme State'leri
  const [filterBrand, setFilterBrand] = useState('');
  const [filterFuel, setFilterFuel] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  // Verileri Firebase'den Çek
  useEffect(() => {
    const getCars = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "cars"));
        // Verileri diziye çevir
        const carList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));
        setCars(carList);
      } catch (error) {
        console.error("Veri çekme hatası:", error);
      } finally {
        setLoading(false);
      }
    };

    getCars();
  }, []);

  // Filtreleme Mantığı
  const filteredCars = cars.filter(car => {
    const matchBrand = car.brand.toLowerCase().includes(filterBrand.toLowerCase()) || 
                       car.model.toLowerCase().includes(filterBrand.toLowerCase());
    const matchFuel = filterFuel === '' || car.fuel === filterFuel;
    const matchMinPrice = minPrice === '' || car.price >= Number(minPrice);
    const matchMaxPrice = maxPrice === '' || car.price <= Number(maxPrice);

    return matchBrand && matchFuel && matchMinPrice && matchMaxPrice;
  });

  if (loading) return <div className="text-center mt-20 text-xl">Araçlar yükleniyor...</div>;

  return (
    <div className="container mx-auto p-4">
      
      {/* --- FİLTRELEME ALANI --- */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-8 grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Arama Çubuğu */}
        <div className="relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input 
              type="text" 
              placeholder="Marka veya Model Ara..." 
              className="w-full pl-10 p-2 border rounded bg-gray-50"
              value={filterBrand}
              onChange={(e) => setFilterBrand(e.target.value)}
            />
        </div>

        {/* Yakıt Seçimi */}
        <select 
          className="p-2 border rounded bg-gray-50"
          value={filterFuel}
          onChange={(e) => setFilterFuel(e.target.value)}
        >
          <option value="">Tüm Yakıt Tipleri</option>
          <option value="Benzin">Benzin</option>
          <option value="Dizel">Dizel</option>
          <option value="Elektrik">Elektrik</option>
          <option value="Hibrit">Hibrit</option>
        </select>

        {/* Min Fiyat */}
        <input 
          type="number" 
          placeholder="Min TL" 
          className="p-2 border rounded bg-gray-50"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
        />

        {/* Max Fiyat */}
        <input 
          type="number" 
          placeholder="Max TL" 
          className="p-2 border rounded bg-gray-50"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
        />
      </div>

      {/* --- ARAÇ LİSTESİ --- */}
      {filteredCars.length === 0 ? (
        <div className="text-center text-gray-500 text-lg">Aradığınız kriterlere uygun araç bulunamadı.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredCars.map((car) => (
            <Link to={`/car/${car.id}`} key={car.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition duration-300 transform hover:-translate-y-1">
              
              {/* Araç Resmi */}
              <div className="h-48 overflow-hidden relative">
                <img 
  src={car.imageUrls ? car.imageUrls[0] : car.imageUrl} 
  alt={car.model} 
  className="w-full h-full object-cover" 
/>
                <div className="absolute top-2 right-2 bg-blue-600 text-white text-xs px-2 py-1 rounded">
                  {car.year}
                </div>
              </div>

              {/* Araç Bilgileri */}
              <div className="p-4">
                <h3 className="text-lg font-bold text-gray-800">{car.brand} {car.model}</h3>
                
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <FaGasPump className="text-orange-500" /> {car.fuel}
                  </div>
                  <div className="flex items-center gap-1">
                    <FaCalendarAlt className="text-blue-500" /> {car.year}
                  </div>
                </div>

                <div className="mt-4 flex justify-between items-center">
                  <span className="text-xl font-bold text-blue-700">
                    {car.price.toLocaleString('tr-TR')} ₺
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;