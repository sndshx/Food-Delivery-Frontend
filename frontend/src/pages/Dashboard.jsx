import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Package, Clock, CheckCircle, XCircle, PlusCircle, UtensilsCrossed, Truck, ReceiptText } from 'lucide-react';

const statusMap = {
  pending: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', icon: Clock },
  preparing: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', icon: UtensilsCrossed },
  out_for_delivery: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', icon: Truck },
  delivered: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', icon: CheckCircle },
  cancelled: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', icon: XCircle },
};

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menu, setMenu] = useState([]);
  const [restId, setRestId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', category: '', image_url: '' });

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    load();
  }, [user, navigate]);

  const load = async () => {
    try {
      const cfg = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get('http://localhost:5000/api/orders', cfg);
      setOrders(data);
      if (user.role === 'restaurant') {
        const { data: all } = await axios.get('http://localhost:5000/api/restaurants');
        const mine = all.find(r => r.owner_id === user.id);
        if (mine) {
          setRestId(mine.id);
          const { data: d } = await axios.get(`http://localhost:5000/api/restaurants/${mine.id}`);
          setMenu(d.menu || []);
        }
      }
      setLoading(false);
    } catch { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`http://localhost:5000/api/orders/${id}/status`, { status }, { headers: { Authorization: `Bearer ${user.token}` } });
      load();
    } catch (e) { alert(e.response?.data?.message || 'Failed'); }
  };

  const addItem = async (e) => {
    e.preventDefault();
    if (!restId) return alert('No restaurant linked.');
    try {
      await axios.post(`http://localhost:5000/api/restaurants/${restId}/menu`, form, { headers: { Authorization: `Bearer ${user.token}` } });
      setForm({ name: '', description: '', price: '', category: '', image_url: '' });
      load();
    } catch (e) { alert(e.response?.data?.message || 'Failed'); }
  };

  if (loading) return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/50">
      <div className="w-10 h-10 border-[3px] border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/50 py-8 px-4 sm:px-6 lg:px-8 w-full">
      <div className="max-w-[90%] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
          <div>
            <h1 className="text-2xl font-black text-gray-900">Dashboard</h1>
            <p className="text-base text-gray-600">
              Welcome, <span className="font-bold text-gray-800">{user.name}</span>
              <span className="inline-block ml-2 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase tracking-wider rounded-full">{user.role}</span>
            </p>
          </div>
          <button onClick={() => { logout(); navigate('/'); }} className="flex items-center gap-2 px-4 py-2 text-sm text-red-500 bg-white border border-red-100 rounded-xl hover:bg-red-50 transition font-medium shadow-sm">
            <LogOut size={14} /> Sign Out
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Total Orders', val: orders.length, color: 'text-gray-900' },
            { label: 'Pending', val: orders.filter(o => o.status === 'pending').length, color: 'text-amber-600' },
            { label: 'Delivered', val: orders.filter(o => o.status === 'delivered').length, color: 'text-emerald-600' },
            { label: 'Revenue', val: `रु ${orders.reduce((t, o) => t + parseFloat(o.total_amount || 0), 0).toFixed(0)}`, color: 'text-gray-900' },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} className="bg-white rounded-2xl shadow-md p-5">
              <p className="text-xs text-emerald-700 uppercase tracking-wider font-semibold mb-1">{s.label}</p>
              <p className={`text-2xl font-black ${s.color}`}>{s.val}</p>
            </motion.div>
          ))}
        </div>

        <div className={`grid gap-8 ${user.role === 'restaurant' ? 'grid-cols-1 lg:grid-cols-5' : 'grid-cols-1'}`}>

          {/* Orders */}
          <div className={user.role === 'restaurant' ? 'lg:col-span-3' : ''}>
            <h2 className="text-lg font-black text-gray-900 mb-5 flex items-center gap-2">
              <ReceiptText size={18} className="text-emerald-500" />
              {user.role === 'customer' ? 'Your Orders' : 'Incoming Orders'}
            </h2>

            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-md p-16 text-center">
                <Package size={44} className="mx-auto text-emerald-200 mb-3" />
                <p className="font-medium text-gray-600">No orders yet</p>
                <p className="text-sm text-gray-400">Orders will appear here once placed</p>
              </div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence>
                  {orders.map((o, i) => {
                    const s = statusMap[o.status] || statusMap.pending;
                    const Icon = s.icon;
                    return (
                      <motion.div key={o.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                        className="bg-white rounded-2xl shadow-md p-5 hover:shadow-lg transition"
                      >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-3">
                          <div>
                            <p className="text-xs text-gray-400 font-medium">Order #{o.id} · {new Date(o.created_at).toLocaleString()}</p>
                            <p className="text-xl font-black text-gray-900 mt-0.5">रु {parseFloat(o.total_amount).toFixed(0)}</p>
                          </div>
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${s.bg} ${s.text} ${s.border}`}>
                            <Icon size={12} /> {o.status.replace('_', ' ')}
                          </span>
                        </div>

                        <p className="text-xs text-gray-400 mb-4">Payment: {o.payment_method.toUpperCase()}</p>

                        {user.role === 'restaurant' && o.status === 'pending' && (
                          <div className="flex gap-2">
                            <motion.button whileTap={{ scale: 0.95 }} onClick={() => updateStatus(o.id, 'preparing')} className="flex-1 py-2.5 bg-gradient-to-r from-emerald-600 to-green-500 text-white text-xs font-bold rounded-xl shadow-md transition">Accept & Prepare</motion.button>
                            <motion.button whileTap={{ scale: 0.95 }} onClick={() => updateStatus(o.id, 'cancelled')} className="flex-1 py-2.5 bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold rounded-xl transition">Reject</motion.button>
                          </div>
                        )}
                        {user.role === 'restaurant' && o.status === 'preparing' && (
                          <motion.button whileTap={{ scale: 0.95 }} onClick={() => updateStatus(o.id, 'out_for_delivery')} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition">Send for Delivery</motion.button>
                        )}
                        {(user.role === 'delivery' || user.role === 'admin') && o.status === 'out_for_delivery' && (
                          <motion.button whileTap={{ scale: 0.95 }} onClick={() => updateStatus(o.id, 'delivered')} className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-green-500 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center gap-1"><CheckCircle size={14} /> Mark Delivered</motion.button>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Restaurant Management */}
          {user.role === 'restaurant' && (
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl shadow-md p-6">
                <h3 className="font-bold text-gray-900 mb-5 flex items-center gap-2 text-sm"><PlusCircle size={16} className="text-emerald-500" /> Add Menu Item</h3>
                <form onSubmit={addItem} className="space-y-3">
                  <input type="text" placeholder="Item name" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition" />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="number" step="0.01" placeholder="Price" required value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition" />
                    <input type="text" placeholder="Category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition" />
                  </div>
                  <input type="text" placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition" />
                  <input type="url" placeholder="Image URL (optional)" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition" />
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" className="w-full py-3 bg-gradient-to-r from-emerald-600 to-green-500 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition text-sm">Add Item</motion.button>
                </form>
              </div>

              <div className="bg-white rounded-2xl shadow-md p-6">
                <h3 className="font-bold text-gray-900 mb-5 flex items-center gap-2 text-sm"><UtensilsCrossed size={16} className="text-emerald-500" /> Your Menu</h3>
                {menu.length === 0 ? (
                  <div className="text-center py-10 text-gray-400 bg-emerald-50/30 rounded-xl border border-dashed border-emerald-200 text-sm">No items yet. Add some above!</div>
                ) : (
                  <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {menu.map(item => (
                      <div key={item.id} className="flex justify-between items-center p-3.5 bg-emerald-50/30 rounded-xl hover:bg-emerald-50 transition">
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-gray-800 text-sm truncate">{item.name}</p>
                          <p className="text-xs text-gray-400 truncate">{item.description}</p>
                        </div>
                        <span className="font-black text-emerald-600 text-sm ml-3 shrink-0">रु {parseFloat(item.price).toFixed(0)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
