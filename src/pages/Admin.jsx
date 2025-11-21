import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, storage, auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { collection, addDoc, getDocs, deleteDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { FaTrash, FaSignOutAlt, FaImages, FaTimes, FaEdit } from 'react-icons/fa'; // FaEdit eklendi
import toast from 'react-hot-toast';

const Admin = () => {
  const navigate = useNavigate();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Düzenleme modu state'leri
  const [editMode, setEditMode] = useState(null); // Düzenlenen aracın ID'si
  const [oldImageUrls, setOldImageUrls] = useState([]); // Düzenleme sırasında eski resimler

  const [formData, setFormData] = useState({
    brand: '', model: '', year: '', price: '', contactNumber: '', fuel: 'Benzin', description: ''
  });
  
  const [imageFiles, setImageFiles] = useState([]); 
  const [previews, setPreviews] = useState([]);

  // --- VERİLERİ ÇEK ---
  const fetchCars = async () => {
    const querySnapshot = await getDocs(collection(db, "cars"));
    setCars(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => { fetchCars(); }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  // --- DÜZENLEMEYİ BAŞLAT ---
  const handleEdit = (car) => {
    setEditMode(car.id);
    setFormData({
      brand: car.brand, model: car.model, year: car.year, price: car.price,
      contactNumber: car.contactNumber, fuel: car.fuel, description: car.description,
    });
    setOldImageUrls(car.imageUrls || []); // Eğer eski resimler varsa yükle
    setImageFiles([]); // Yeni resim seçimi state'ini temizle
    setPreviews([]); // Önizlemeyi temizle
    window.scrollTo(0, 0); // Sayfanın başına git
  };

  // --- DÜZENLEMEYİ İPTAL ET ---
  const handleCancelEdit = () => {
    setEditMode(null);
    setFormData({ brand: '', model: '', year: '', price: '', contactNumber: '', fuel: 'Benzin', description: '' });
    setOldImageUrls([]);
    setImageFiles([]);
    setPreviews([]);
  };

  // --- SİLME ---
  const handleDelete = async (id) => {
    if (window.confirm("Bu ilanı silmek istediğine emin misin?")) {
      try {
        await deleteDoc(doc(db, "cars", id));
        toast.success("İlan başarıyla silindi");
        fetchCars();
      } catch (error) {
        toast.error("Silinemedi: " + error.message);
      }
    }
  };

  // --- ÇIKIŞ ---
  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };
  
  // --- GÖRSEL SEÇİMİ VE ÖNİZLEME ---
  const handleImageChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files);
      setImageFiles(filesArray);

      const previewUrls = filesArray.map(file => URL.createObjectURL(file));
      setPreviews(previewUrls);
    }
  };

  const clearImages = () => {
    setImageFiles([]);
    setPreviews([]);
  };

  // --- KAYDET / GÜNCELLE (Büyük Fonksiyon) ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    let imageUrls = oldImageUrls; // Varsayılan olarak eski URL'ler kalsın

    try {
      if (imageFiles.length > 0) {
        // YENİ RESİM YÜKLEME VAR
        const uploadPromises = [];
        for (const file of imageFiles) {
          const storageRef = ref(storage, `cars/${Date.now()}_${file.name}`);
          uploadPromises.push(uploadBytes(storageRef, file).then(snapshot => getDownloadURL(snapshot.ref)));
        }
        imageUrls = await Promise.all(uploadPromises);
      } else if (!editMode && imageFiles.length === 0) {
        // EKLEME MODUNDA RESİM ŞART
        toast.error("Lütfen en az 1 fotoğraf seçin!");
        setLoading(false);
        return;
      }
      
      const carData = {
        ...formData,
        price: Number(formData.price),
        year: Number(formData.year),
        imageUrls: imageUrls, 
        updatedAt: serverTimestamp()
      };
      
      if (editMode) {
        // GÜNCELLEME İŞLEMİ
        await updateDoc(doc(db, "cars", editMode), carData);
        toast.success("İlan başarıyla güncellendi! ✅");
      } else {
        // YENİ EKLEME İŞLEMİ
        await addDoc(collection(db, "cars"), {
          ...carData,
          createdAt: serverTimestamp()
        });
        toast.success("Yeni araç eklendi! 🚗");
      }

      // Temizlik
      handleCancelEdit();
      fetchCars();

    } catch (error) {
      console.error(error);
      toast.error("Hata: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8 bg-white p-4 rounded shadow">
        <h2 className="text-2xl font-bold text-gray-800">Yönetim Paneli</h2>
        <button onClick={handleLogout} className="flex items-center gap-2 text-red-600 hover:text-red-800 font-bold">
          <FaSignOutAlt /> Çıkış
        </button>
      </div>
      
      {/* --- FORM ALANI --- */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-10 border-t-4 border-blue-600">
        <h3 className="text-xl font-bold mb-4 text-gray-700">
          {editMode ? '🛠️ İlanı Düzenle' : '✨ Yeni Araç Ekle'}
        </h3>
        
        {editMode && (
          <div className="bg-yellow-50 text-yellow-800 p-2 rounded text-sm mb-4 flex justify-between items-center">
            <span>Şu an **{formData.brand} {formData.model}** aracını düzenliyorsunuz.</span>
            <button type="button" onClick={handleCancelEdit} className="text-blue-600 font-bold hover:text-blue-800">İptal</button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <input type="text" name="brand" placeholder="Marka" value={formData.brand} onChange={handleChange} required className="border p-2 rounded" />
            <input type="text" name="model" placeholder="Model" value={formData.model} onChange={handleChange} required className="border p-2 rounded" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input type="number" name="year" placeholder="Yıl" value={formData.year} onChange={handleChange} required className="border p-2 rounded" />
            <input type="number" name="price" placeholder="Fiyat (TL)" value={formData.price} onChange={handleChange} required className="border p-2 rounded" />
          </div>
          <input type="tel" name="contactNumber" placeholder="Telefon (905...)" value={formData.contactNumber} onChange={handleChange} required className="border p-2 rounded bg-yellow-50" />
          
          <select name="fuel" value={formData.fuel} onChange={handleChange} className="border p-2 rounded">
            <option value="Benzin">Benzin</option>
            <option value="Dizel">Dizel</option>
            <option value="Elektrik">Elektrik</option>
          </select>

          <textarea name="description" placeholder="Açıklama" value={formData.description} onChange={handleChange} rows="3" className="border p-2 rounded"></textarea>

          {/* --- RESİM SEÇİM ALANI --- */}
          <div className="border-2 border-dashed border-gray-300 p-4 rounded text-center hover:bg-gray-50 transition relative">
            {previews.length > 0 && (
              <button type="button" onClick={clearImages} className="absolute top-2 right-2 text-red-500 hover:bg-red-100 p-1 rounded-full">
                <FaTimes />
              </button>
            )}
            
            <label className="cursor-pointer block">
              <span className="text-gray-600 font-medium flex flex-col items-center justify-center gap-2">
                <FaImages className="text-2xl"/> 
                {previews.length > 0 
                  ? `${previews.length} Yeni Fotoğraf Seçildi` 
                  : (editMode ? 'Yeniden Yüklemek İçin Tıkla (Yoksa eski resimler kalır)' : 'Fotoğrafları Seçmek İçin Tıkla (CTRL ile çoklu seç)')}
              </span>
              <input type="file" multiple onChange={handleImageChange} className="hidden" accept="image/*" />
            </label>

            {/* Önizlemeler */}
            <div className="flex gap-2 mt-4 overflow-x-auto p-2 justify-center">
              {/* Eski resimleri göster */}
              {editMode && oldImageUrls.length > 0 && imageFiles.length === 0 && (
                  oldImageUrls.map((url, index) => (
                      <img key={index} src={url} alt={`Mevcut ${index + 1}`} className="w-16 h-16 object-cover rounded border-2 border-green-500 shadow-sm" />
                  ))
              )}
              {/* Yeni seçilen resimleri göster */}
              {previews.length > 0 && (
                previews.map((url, index) => (
                  <img key={index} src={url} alt={`Yeni ${index + 1}`} className="w-16 h-16 object-cover rounded border shadow-sm" />
                ))
              )}
            </div>
          </div>

          <button type="submit" disabled={loading} className="bg-blue-600 text-white p-3 rounded hover:bg-blue-700 transition font-bold">
            {loading ? 'İşleniyor...' : (editMode ? 'Güncelle' : 'Kaydet')}
          </button>
        </form>
      </div>

      {/* --- MEVCUT ARAÇ LİSTESİ TABLOSU --- */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-4 text-gray-800 border-b pb-2">Mevcut İlanlar ({cars.length})</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-600 uppercase text-sm">
                <th className="p-3">Resim</th>
                <th className="p-3">Marka / Model</th>
                <th className="p-3">Fiyat</th>
                <th className="p-3 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {cars.map((car) => (
                <tr key={car.id} className="border-b hover:bg-gray-50 transition">
                  <td className="p-3">
                    <img 
                      src={car.imageUrls ? car.imageUrls[0] : car.imageUrl} 
                      alt={car.model} 
                      className="w-12 h-12 object-cover rounded" 
                    />
                  </td>
                  <td className="p-3 font-medium">
                    {car.brand} <span className="text-gray-500">{car.model}</span>
                    <div className="text-xs text-gray-400">{car.year}</div>
                  </td>
                  <td className="p-3 text-green-600 font-bold">
                    {car.price.toLocaleString()} ₺
                  </td>
                  <td className="p-3 text-right flex justify-end gap-2">
                    {/* DÜZENLEME BUTONU GERİ GELDİ */}
                    <button 
                      onClick={() => handleEdit(car)} 
                      className="text-blue-500 hover:text-blue-700 p-2 bg-blue-50 rounded" title="Düzenle">
                      <FaEdit />
                    </button>
                    <button 
                      onClick={() => handleDelete(car.id)} 
                      className="text-red-500 hover:text-red-700 p-2 bg-red-50 rounded" title="Sil">
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {cars.length === 0 && <p className="text-center text-gray-400 mt-4">Henüz hiç araç eklenmemiş.</p>}
        </div>
      </div>

    </div>
  );
};

export default Admin;