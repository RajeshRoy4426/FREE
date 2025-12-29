import React, { useState, useEffect } from 'react';
import { dataService } from "../services/api";
import { Search, Shield, User, Smartphone, Mail, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await dataService.getUsers();
      setUsers(response.data);
    } catch (error) {
      toast.error("Failed to load profiles");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => 
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.mobileNumber?.includes(searchTerm)
  );

  if (loading) return (
    <div className="flex h-96 items-center justify-center">
      <Loader2 className="animate-spin h-10 w-10 text-primary-600" />
    </div>
  );

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Profiles</h1>
          <p className="text-gray-500">Manage admins, salesmen, and customers</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
          <input 
            type="text"
            placeholder="Search by Name, Email or Mobile..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredUsers.length > 0 ? (
          filteredUsers.map((user) => (
            <div key={user.uid} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-xl font-bold text-gray-500 uppercase">
                    {user.name?.[0] || 'U'}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{user.name || 'Unnamed User'}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full uppercase font-medium ${
                      user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 
                      user.role === 'salesman' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {user.role || 'User'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-sm text-gray-600">
                {user.businessName && (
                  <div className="flex items-center gap-3">
                    <User size={16} className="text-gray-400" />
                    <span>{user.businessName}</span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <Mail size={16} className="text-gray-400" />
                  <span className="truncate">{user.email || 'No Email'}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Smartphone size={16} className="text-gray-400" />
                  <span>{user.mobileNumber || 'No Mobile'}</span>
                </div>
                {user.gst && (
                  <div className="flex items-center gap-3">
                    <Shield size={16} className="text-gray-400" />
                    <span>GST: {user.gst}</span>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-gray-500">
            No profiles found matching your search.
          </div>
        )}
      </div>
    </div>
  );
};

export default UsersPage;
