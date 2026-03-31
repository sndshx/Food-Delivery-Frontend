import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import CartContext from '../context/CartContext';
import AuthContext from '../context/AuthContext';
import { motion } from 'framer-motion';
import { CreditCard, Banknote, ShieldCheck, ArrowLeft, CheckCircle, MapPin, Navigation, Loader2 } from 'lucide-react';

const Checkout = () => {
  const { cart, restaurantId, getCartTotal, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [method, setMethod] = useState('cod');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Location States
  const [address, setAddress] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    if (!user) navigate('/login');
    if (cart.length === 0) navigate('/cart');
  }, [user, cart, navigate]);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          // Use OpenStreetMap Nominatim for free reverse geocoding
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
          const data = await response.json();
          
          if (data && data.display_name) {
            setAddress(data.display_name);
          } else {
            setAddress(`${latitude}, ${longitude}`); // Fallback
          }
        } catch (err) {
          setLocationError("Failed to fetch address from coordinates.");
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setLocationError("Unable to retrieve location. Please check your browser permissions.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await axios.post('http://localhost:5000/api/orders', {
        restaurant_id: restaurantId || 1,
        payment_method: method,
        delivery_address: address,
        orderItems: cart
      }, { headers: { Authorization: `Bearer ${user.token}` } });
      clearCart();
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Order failed');
      setLoading(false);
    }
  };

  if (!user || cart.length === 0) return null;

  const methods = [
    { id: 'cod', icon: Banknote, label: 'Cash on Delivery', desc: 'Pay when your food arrives' },
    { id: 'online', icon: CreditCard, label: 'Online Payment', desc: 'Pay via card or wallet' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/50 py-8 px-4 sm:px-6 lg:px-8 w-full">
      <div className="max-w-[90%] mx-auto" style={{ maxWidth: '1100px' }}>
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-emerald-50 text-gray-500 transition"><ArrowLeft size={20} /></button>
          <div>
            <h1 className="text-2xl font-black text-gray-900">Checkout</h1>
            <p className="text-sm text-gray-600 flex items-center gap-1"><ShieldCheck size={14} className="text-emerald-500" /> Secure & encrypted</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 w-full">
          {/* Order Summary */}
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="md:col-span-2 bg-white rounded-2xl shadow-md p-6 h-fit">
            <h3 className="text-xs uppercase tracking-wider text-emerald-700 font-bold mb-5">Order Summary</h3>
            <div className="space-y-3 mb-6">
              {cart.map(item => (
                <div key={item.menu_item_id || item.id} className="flex justify-between text-sm border-b border-emerald-50 pb-3 last:border-0">
                  <span className="text-gray-600"><span className="text-emerald-600 font-bold mr-1">{item.quantity}×</span> {item.name}</span>
                  <span className="font-bold text-gray-800">रु {(item.price * item.quantity).toFixed(0)}</span>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-emerald-100 flex justify-between items-center">
              <span className="text-sm text-emerald-700 font-bold">Total</span>
              <span className="text-2xl font-black text-gray-900">रु {getCartTotal().toFixed(0)}</span>
            </div>
          </motion.div>

          {/* Payment */}
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="md:col-span-3">
            <form onSubmit={placeOrder} className="bg-white rounded-2xl shadow-md p-6">
              {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl mb-5 border border-red-100">{error}</div>}

              {/* Delivery Address Section */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs uppercase tracking-wider text-emerald-700 font-bold flex items-center gap-1.5">
                    <MapPin size={14} /> Delivery Address
                  </h3>
                  <button 
                    type="button" 
                    onClick={getCurrentLocation}
                    disabled={isLocating}
                    className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 hover:bg-emerald-100 flex items-center gap-1.5 transition-colors disabled:opacity-50 shadow-sm"
                  >
                    {isLocating ? <Loader2 size={12} className="animate-spin" /> : <Navigation size={12} />}
                    {isLocating ? 'Locating...' : 'Use Current Location'}
                  </button>
                </div>

                <div className="relative">
                  <textarea 
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter your full street address or tap 'Use Current Location'..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-[13px] font-medium text-gray-800 placeholder-gray-400 focus:outline-none focus:border-emerald-400 focus:bg-white transition-all resize-none shadow-inner"
                    rows="3"
                    required
                  />
                  {locationError && <p className="text-[11px] text-red-500 font-bold mt-2">{locationError}</p>}
                </div>
              </div>

              <h3 className="text-xs uppercase tracking-wider text-emerald-700 font-bold mb-5 flex items-center gap-1.5">
                <CreditCard size={14} /> Payment Method
              </h3>
              <div className="space-y-3 mb-8">
                {methods.map(m => (
                  <label key={m.id} className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${method === m.id ? 'border-emerald-400 bg-emerald-50 shadow-md' : 'border-gray-200 hover:border-emerald-200'}`}>
                    <input type="radio" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="sr-only" />
                    <div className={`p-2.5 rounded-xl ${method === m.id ? 'bg-gradient-to-tr from-emerald-600 to-green-400 text-white' : 'bg-gray-100 text-gray-400'}`}><m.icon size={20} /></div>
                    <div className="flex-1">
                      <p className={`font-bold text-sm ${method === m.id ? 'text-emerald-800' : 'text-gray-700'}`}>{m.label}</p>
                      <p className="text-xs text-gray-400">{m.desc}</p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${method === m.id ? 'border-emerald-500 bg-emerald-500' : 'border-gray-300'}`}>
                      {method === m.id && <CheckCircle size={12} className="text-white" />}
                    </div>
                  </label>
                ))}
              </div>

              <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} type="submit" disabled={loading}
                className={`w-full py-4 rounded-xl font-bold text-sm text-white shadow-md transition-all ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-emerald-600 to-green-500 hover:shadow-lg'}`}>
                {loading ? 'Processing…' : `Place Order · रु ${getCartTotal().toFixed(0)}`}
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
