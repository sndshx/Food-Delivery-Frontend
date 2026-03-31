import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Store, ReceiptText, TrendingUp, Search, Filter, 
  MoreVertical, ShieldCheck, UserX, Trash2, CheckCircle, 
  XCircle, AlertCircle, ArrowUpRight, ArrowDownRight,
  LayoutDashboard, UserPlus, Settings, LogOut
} from 'lucide-react';

const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({ users: 0, restaurants: 0, orders: 0, revenue: 0 });
  const [usersList, setUsersList] = useState([]);
  const [restaurantsList, setRestaurantsList] = useState([]);
  const [ordersList, setOrdersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const cfg = { headers: { Authorization: `Bearer ${user.token}` } };
      
      // In a real app, these would be dedicated admin endpoints
      const [uRes, rRes, oRes] = await Promise.all([
        axios.get('http://localhost:5000/api/auth/me', cfg).catch(() => ({ data: [] })), // Placeholder for users list
        axios.get('http://localhost:5000/api/restaurants', cfg),
        axios.get('http://localhost:5000/api/orders', cfg)
      ]);

      const orders = oRes.data || [];
      const restaurants = rRes.data || [];
      
      setOrdersList(orders);
      setRestaurantsList(restaurants);
      // For now, using placeholders for users as real admin endpoints might missing
      setUsersList([{ id: 1, name: user.name, email: user.email, role: 'admin', created_at: new Date() }]);

      setStats({
        users: 124, // Mock
        restaurants: restaurants.length,
        orders: orders.length,
        revenue: orders.reduce((acc, o) => acc + parseFloat(o.total_amount || 0), 0)
      });
      
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch admin data', err);
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'restaurants', label: 'Restaurants', icon: Store },
    { id: 'orders', label: 'Orders', icon: ReceiptText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-600 rounded-full animate-spin" />
        <p className="text-emerald-700 font-bold animate-pulse">Initializing Command Center...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans">
      {/* ─── SIDEBAR ─── */}
      <aside className="w-72 bg-white border-r border-gray-200 hidden xl:flex flex-col sticky top-0 h-screen">
        <div className="p-8 border-b border-gray-50">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-green-400 flex items-center justify-center text-white font-black text-xl shadow-lg">OK</div>
            <span className="text-2xl font-black text-gray-900 tracking-tighter">Admin<span className="text-emerald-500">.</span></span>
          </div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Management Portal</p>
        </div>

        <nav className="flex-1 p-6 space-y-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl font-bold transition-all duration-300 ${
                activeTab === tab.id 
                ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-600/20 scale-[1.02]' 
                : 'text-gray-500 hover:bg-emerald-50 hover:text-emerald-600'
              }`}
            >
              <tab.icon size={20} />
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-gray-50">
          <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-3xl p-5 border border-emerald-100/50 relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
            <div className="relative z-10">
              <p className="text-xs font-black text-emerald-800 uppercase tracking-wider mb-3">Administrator</p>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center border border-emerald-100 text-emerald-600 font-bold">{user.name[0]}</div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-gray-900 truncate">{user.name}</p>
                  <p className="text-[10px] text-gray-500 truncate">{user.email}</p>
                </div>
              </div>
              <button 
                onClick={() => { logout(); navigate('/'); }}
                className="w-full py-2.5 bg-white border border-emerald-200 text-emerald-700 text-xs font-black rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <LogOut size={14} /> End Session
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* ─── MAIN CONTENT ─── */}
      <main className="flex-1 overflow-x-hidden pt-24 md:pt-0">
        <header className="h-24 bg-white/70 backdrop-blur-xl border-b border-gray-100 sticky top-0 z-40 px-8 flex items-center justify-between xl:hidden">
           <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-black">OK</div>
            <span className="text-xl font-black text-gray-900">Admin Panel</span>
          </div>
          <button className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600"><Users size={20}/></button>
        </header>

        <div className="p-8 max-w-7xl mx-auto space-y-10">
          {/* Section: Welcome & Actions */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tight flex items-center gap-4">
                Welcome back, {user.name.split(' ')[0]} <span className="text-3xl animate-bounce">👋</span>
              </h1>
              <p className="text-gray-500 font-medium text-lg mt-1 tracking-tight">System is healthy and running smoothly.</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500 transition-colors" size={18} />
                <input 
                  type="text" 
                  placeholder="Universal Search..." 
                  className="pl-12 pr-6 py-4 bg-white border border-gray-200 rounded-2xl w-64 md:w-80 text-sm focus:outline-none focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500/50 transition-all shadow-sm hover:shadow-md"
                />
              </div>
              <button className="p-4 bg-white border border-gray-200 rounded-2xl text-gray-500 hover:text-emerald-600 hover:border-emerald-200 transition-all shadow-sm"><Filter size={20} /></button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div 
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-10"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'Platform Users', val: stats.users, change: '+12%', icon: Users, color: 'bg-blue-500' },
                    { label: 'Active Kitchens', val: stats.restaurants, change: '+5%', icon: Store, color: 'bg-emerald-500' },
                    { label: 'Total Orders', val: stats.orders, change: '+28%', icon: ReceiptText, color: 'bg-amber-500' },
                    { label: 'Total Revenue', val: `रु ${stats.revenue.toFixed(0)}`, change: '+18%', icon: TrendingUp, color: 'bg-purple-500' },
                  ].map((s, i) => (
                    <motion.div 
                      key={i} 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-white rounded-[32px] p-7 shadow-sm border border-gray-100/50 hover:shadow-xl hover:shadow-emerald-900/5 transition-all duration-500 relative overflow-hidden group"
                    >
                      <div className="relative z-10 flex justify-between items-start">
                        <div className={`p-4 rounded-2xl ${s.color} text-white shadow-lg`}>
                          <s.icon size={22} />
                        </div>
                        <div className="flex flex-col items-end">
                          <span className={`flex items-center gap-1 text-xs font-black ${s.change.startsWith('+') ? 'text-emerald-600' : 'text-red-500'}`}>
                            {s.change.startsWith('+') ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>}
                            {s.change}
                          </span>
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">since last month</span>
                        </div>
                      </div>
                      <div className="mt-6">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{s.label}</p>
                        <p className="text-3xl font-black text-gray-900">{s.val}</p>
                      </div>
                      {/* Decorative elements */}
                      <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-150 transition-transform duration-1000">
                        <s.icon size={80} strokeWidth={2.5} />
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Sub-sections Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                   {/* Table: Recent Activity */}
                   <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 p-8 overflow-hidden">
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="text-xl font-black text-gray-900">Platform Performance</h3>
                      <button className="text-emerald-600 font-black text-xs uppercase tracking-widest hover:underline">View Analytics</button>
                    </div>
                    {/* Placeholder for a chart or more detailed stats */}
                    <div className="aspect-[16/9] bg-emerald-50/50 border border-emerald-100 rounded-[32px] flex items-center justify-center border-dashed group cursor-pointer hover:bg-emerald-50 transition-all">
                        <div className="text-center">
                          <div className="w-16 h-16 rounded-full bg-white shadow-md mx-auto flex items-center justify-center text-emerald-600 mb-4 group-hover:scale-110 transition-transform">
                            <TrendingUp size={28} />
                          </div>
                          <p className="font-bold text-emerald-800">Operational Insight Chart</p>
                          <p className="text-xs text-emerald-600/60 font-medium">Click to generate real-time metrics</p>
                        </div>
                    </div>
                  </div>

                  {/* Table: Critical Alerts */}
                  <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 p-8">
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="text-xl font-black text-gray-900">Critical Notifications</h3>
                      <span className="px-3 py-1 bg-red-100 text-red-600 text-[10px] font-black uppercase tracking-widest rounded-full">3 Attention Required</span>
                    </div>
                    <div className="space-y-4">
                      {[
                        { title: 'System Latency', desc: 'API response times increased by 150ms in Thamel region.', time: '12m ago', icon: AlertCircle, color: 'text-amber-500', bg: 'bg-amber-50' },
                        { title: 'Failed Orders', desc: '3 transactions rejected due to gateway timeout.', time: '45m ago', icon: XCircle, color: 'text-red-500', bg: 'bg-red-50' },
                        { title: 'New Partner Request', desc: 'Kathmandu Curry Hub is awaiting verification.', time: '2h ago', icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                      ].map((alert, i) => (
                        <div key={i} className={`flex gap-4 p-5 ${alert.bg} rounded-[24px] border border-white/50 hover:scale-[1.01] transition-transform cursor-pointer shadow-sm`}>
                          <div className={`shrink-0 w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center ${alert.color}`}>
                            <alert.icon size={22} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center justify-between gap-4 mb-1">
                              <p className="font-bold text-gray-900 truncate">{alert.title}</p>
                              <span className="shrink-0 text-[10px] text-gray-400 font-bold uppercase tracking-wider">{alert.time}</span>
                            </div>
                            <p className="text-xs text-gray-500 leading-relaxed truncate">{alert.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'users' && (
              <motion.div 
                key="users"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white rounded-[40px] shadow-sm border border-gray-100 p-8"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10">
                  <h3 className="text-2xl font-black text-gray-900">Manage Users</h3>
                  <button className="flex items-center gap-2 px-6 py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-xl shadow-emerald-600/20 hover:bg-emerald-700 transition-all text-sm">
                    <UserPlus size={18} /> Onboard New User
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="pb-5 px-4 text-[10px] text-emerald-700 font-black uppercase tracking-widest w-[40%]">User Profile</th>
                        <th className="pb-5 px-4 text-[10px] text-emerald-700 font-black uppercase tracking-widest">Role</th>
                        <th className="pb-5 px-4 text-[10px] text-emerald-700 font-black uppercase tracking-widest">Signed Up</th>
                        <th className="pb-5 px-4 text-right text-[10px] text-emerald-700 font-black uppercase tracking-widest">Operations</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {usersList.map((u, i) => (
                        <tr key={i} className="group hover:bg-emerald-50/30 transition-colors">
                          <td className="py-6 px-4">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-gray-100 to-gray-50 border border-gray-200 flex items-center justify-center text-gray-600 font-black shadow-sm group-hover:scale-110 transition-transform">
                                {u.name[0]}
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-gray-900 truncate">{u.name}</p>
                                <p className="text-xs text-gray-500 truncate">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-6 px-4">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                              u.role === 'admin' ? 'bg-purple-100 text-purple-600' : 
                              u.role === 'restaurant' ? 'bg-blue-100 text-blue-600' : 
                              'bg-emerald-100 text-emerald-600'
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="py-6 px-4">
                            <p className="text-sm font-bold text-gray-700">{new Date(u.created_at).toLocaleDateString()}</p>
                            <p className="text-[10px] text-gray-400 font-medium">at {new Date(u.created_at).toLocaleTimeString()}</p>
                          </td>
                          <td className="py-6 px-4 text-right">
                             <div className="flex items-center justify-end gap-2">
                                <button className="p-3 bg-white border border-gray-100 text-gray-400 hover:text-emerald-600 hover:border-emerald-200 rounded-xl transition-all shadow-sm"><Settings size={16}/></button>
                                <button className="p-3 bg-white border border-gray-100 text-gray-400 hover:text-red-500 hover:border-red-200 rounded-xl transition-all shadow-sm"><Trash2 size={16}/></button>
                             </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {(activeTab === 'restaurants' || activeTab === 'orders') && (
               <motion.div 
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-[40px] shadow-sm border border-gray-100 p-24 text-center"
              >
                <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mx-auto mb-8 shadow-inner animate-pulse">
                  <Store size={40} />
                </div>
                <h3 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Management View Restricted</h3>
                <p className="max-w-md mx-auto text-gray-500 font-medium text-lg leading-relaxed">
                  The {activeTab} orchestration module is currently undergoing a Super Premium overhaul to match the new design specification.
                </p>
                <button 
                  onClick={() => setActiveTab('overview')}
                  className="mt-10 px-8 py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-xl shadow-emerald-600/20 hover:scale-105 transition-all"
                >
                  Return to Headquarters
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Floating Heart / Brand Mark */}
        <div className="fixed bottom-10 right-10 flex flex-col items-center gap-4">
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="px-4 py-2 bg-white backdrop-blur-xl border border-gray-200 rounded-2xl shadow-2xl flex items-center gap-3"
            >
              <Heart className="text-red-500 fill-red-500" size={16} />
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">Crafted in Kathmandu</span>
            </motion.div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
