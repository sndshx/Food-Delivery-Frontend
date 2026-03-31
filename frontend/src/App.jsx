import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';

import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Restaurants from './pages/Restaurants';
import RestaurantDetail from './pages/RestaurantDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Dashboard from './pages/Dashboard';
import Menu from './pages/Menu';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';

function AppContent() {
  const location = useLocation();
  const hideFooterPaths = ['/login', '/register'];
  const currentPath = location.pathname.toLowerCase().replace(/\/$/, '') || '/';
  
  const shouldHideFooter = hideFooterPaths.some(path => 
    currentPath === path.toLowerCase()
  );

  // Define paths where the bulky footer intro should be hidden
  const hideIntroPaths = ['/cart'];
  
  // Define known routes to detect 404
  const knownPaths = ['/', '/login', '/register', '/restaurants', '/menu', '/cart', '/checkout', '/dashboard', '/admin-dashboard'];
  
  const isNotFound = !knownPaths.some(path => {
    if (path.includes(':')) {
      const regex = new RegExp('^' + path.replace(/:[^\/]+/, '[^/]+') + '$', 'i');
      return regex.test(location.pathname);
    }
    const normalizedPath = path.toLowerCase().replace(/\/$/, '') || '/';
    return currentPath === normalizedPath;
  });

  const shouldHideIntro = isNotFound || hideIntroPaths.some(path => currentPath === path.toLowerCase());

  return (
    <>
      <Navbar />
      <CartDrawer />
      <main className="pt-20">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/restaurants" element={<Restaurants />} />
          <Route path="/restaurants/:id" element={<RestaurantDetail />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!shouldHideFooter && <Footer hideIntro={shouldHideIntro} />}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <AppContent />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
