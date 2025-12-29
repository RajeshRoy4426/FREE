import React, { useState, useEffect } from 'react';
import { dataService } from "../services/api";
import { Package, ShoppingCart, Users, DollarSign, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const Dashboard = () => {
  const [data, setData] = useState({ products: [], orders: [], users: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [p, o, u] = await Promise.all([
          dataService.getProducts(),
          dataService.getOrders(),
          dataService.getUsers()
        ]);
        setData({ products: p.data, orders: o.data, users: u.data });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const stats = [
    { title: "Total Products", value: data.products.length, icon: <Package className="text-blue-500" />, bg: "bg-blue-50" },
    { title: "Total Orders", value: data.orders.length, icon: <ShoppingCart className="text-green-500" />, bg: "bg-green-50" },
    { title: "Active Users", value: data.users.length, icon: <Users className="text-purple-500" />, bg: "bg-purple-50" },
    { title: "Revenue", value: "₹" + data.orders.reduce((acc, curr) => acc + (curr.totalAmount || 0), 0), icon: <DollarSign className="text-orange-500" />, bg: "bg-orange-50" },
  ];

  if (loading) return (
    <div className="flex h-full items-center justify-center">
      <Loader2 className="animate-spin h-10 w-10 text-primary-600" />
    </div>
  );

  return (
    <div className="p-6">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Overview</h1>
        <p className="text-gray-500">Welcome to your wholesale dashboard</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4"
          >
            <div className={`p-4 rounded-xl ${stat.bg}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold mb-4">Recent Orders</h2>
          <div className="space-y-4">
            {data.orders.slice(0, 5).map((order) => (
              <div key={order.id} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg transition">
                <div>
                  <p className="font-semibold text-gray-700">Order #{order.id?.slice(-6)}</p>
                  <p className="text-xs text-gray-400">{order.orderDate}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {order.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold mb-4">Top Products</h2>
          <div className="space-y-4">
            {data.products.slice(0, 5).map((product) => (
              <div key={product.id} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg transition">
                <img src={product.photoURL || 'https://via.placeholder.com/40'} className="w-10 h-10 rounded-lg object-cover" alt="" />
                <div className="flex-1">
                  <p className="font-semibold text-gray-700">{product.itemName}</p>
                  <p className="text-xs text-gray-400">{product.category}</p>
                </div>
                <p className="font-bold text-gray-700">₹{product.price}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
