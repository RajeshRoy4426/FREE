import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import Dashboard from './pages/Dashboard';
import ProductsPage from './pages/ProductsPage';
import OrdersPage from './pages/OrdersPage';
import UsersPage from './pages/UsersPage';
import { LayoutDashboard, Package, ShoppingCart, Users, LogOut, Menu, X } from 'lucide-react';

const App = () => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
  };

  if (!user) {
    return (
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage onLoginSuccess={setUser} />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    );
  }

  return (
    <Router>
      <div className="flex min-h-screen bg-gray-50">
        {/* Sidebar */}
        <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-gray-200 transition-all duration-300 fixed h-full z-20`}>
          <div className="p-6 flex items-center gap-3">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold">V</div>
            {isSidebarOpen && <span className="text-xl font-bold text-gray-800">VMPL Admin</span>}
          </div>

          <nav className="mt-6 px-4 space-y-2">
            {[
              { label: 'Dashboard', icon: <LayoutDashboard />, path: '/' },
              { label: 'Products', icon: <Package />, path: '/products' },
              { label: 'Orders', icon: <ShoppingCart />, path: '/orders' },
              { label: 'Profiles', icon: <Users />, path: '/users' },
            ].map((item) => (
              <Link key={item.path} to={item.path} className="flex items-center gap-4 px-4 py-3 text-gray-600 hover:bg-primary-50 hover:text-primary-600 rounded-xl transition group">
                {item.icon}
                {isSidebarOpen && <span className="font-medium">{item.label}</span>}
              </Link>
            ))}
          </nav>

          <button 
            onClick={handleLogout}
            className="absolute bottom-8 left-4 right-4 flex items-center gap-4 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition"
          >
            <LogOut />
            {isSidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </aside>

        {/* Main Content */}
        <main className={`flex-1 ${isSidebarOpen ? 'ml-64' : 'ml-20'} transition-all duration-300`}>
          <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-10">
            <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-gray-100 rounded-lg">
              {isSidebarOpen ? <X /> : <Menu />}
            </button>
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-600">{user.name || user.email}</span>
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold uppercase">
                {user.name?.[0] || 'A'}
              </div>
            </div>
          </header>

          <div className="max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
};

export default App;
