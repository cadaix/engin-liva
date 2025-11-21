import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { FaArrowLeft, FaCalendarAlt, FaGasPump, FaMoneyBillWave, FaPhone, FaWhatsapp, FaChevronLeft, FaChevronRight } from 'react-icons/fa';

const CarDetail = () => {
  const { id } = useParams();
  const [car, setCar] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0); // Slider için sayaç

  useEffect(() => {
    const getCarDetail = async () => {
        const docSnap = await getDoc(doc(db, "cars", id));
        if (docSnap.exists()) setCar(docSnap.data());
    };
    getCarDetail();
  }, [id]);

  if (!car) return <div className="text-center mt-20">Yükleniyor...</div>;

  // Veri uyumluluğu: Eski kayıt mı yeni kayıt mı?
  const images = car.imageUrls || [car.imageUrl]; 

  // Slider Fonksiyonları
  const nextImage = () => setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  const prevImage = () => setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));

  return (
    <div className="container mx-auto p-4 max-w-5xl">
      <Link to="/" className="flex items-center gap-2 text-gray-600 mb-4"><FaArrowLeft /> Geri Dön</Link>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-2">
        
        {/* --- SLIDER ALANI --- */}
        <div className="relative h-96 bg-gray-900 flex items-center justify-center">
          <img src={images[currentImageIndex]} className="max-w-full max-h-full object-contain" />
          
          {/* Eğer birden fazla resim varsa okları göster */}
          {images.length > 1 && (
            <>
              <button onClick={prevImage} className="absolute left-2 bg-black/50 text-white p-2 rounded-full hover:bg-black"><FaChevronLeft /></button>
              <button onClick={nextImage} className="absolute right-2 bg-black/50 text-white p-2 rounded-full hover:bg-black"><FaChevronRight /></button>
              
              {/* Noktalar (Dots) */}
              <div className="absolute bottom-4 flex gap-2">
                {images.map((_, idx) => (
                  <div key={idx} className={`w-2 h-2 rounded-full ${idx === currentImageIndex ? 'bg-white' : 'bg-gray-500'}`}></div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* --- BİLGİLER --- */}
        <div className="p-8">
          <h1 className="text-3xl font-bold mb-2">{car.brand} {car.model}</h1>
          <div className="text-3xl font-bold text-blue-600 mb-6">{car.price.toLocaleString()} ₺</div>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-50 p-3 rounded flex items-center gap-2"><FaCalendarAlt className="text-blue-500"/> {car.year}</div>
            <div className="bg-gray-50 p-3 rounded flex items-center gap-2"><FaGasPump className="text-orange-500"/> {car.fuel}</div>
          </div>
          
          <p className="text-gray-600 mb-6">{car.description}</p>

          <div className="space-y-3">
             <a href={`tel:+${car.contactNumber}`} className="w-full bg-green-600 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-green-700"><FaPhone /> Ara</a>
             <a href={`https://wa.me/${car.contactNumber}`} target="_blank" className="w-full bg-green-500 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-green-600"><FaWhatsapp /> WhatsApp</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarDetail;