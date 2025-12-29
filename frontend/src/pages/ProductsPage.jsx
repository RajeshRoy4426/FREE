import React, { useState, useEffect } from 'react';
import { dataService } from "../services/api";
import { Plus, Search, Filter, MoreVertical, Package, Loader2, X, ChevronDown, ChevronRight, Edit, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import ProductForm from '../components/ProductForm';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedCategories, setExpandedCategories] = useState({}); 
  const [activeActionMenu, setActiveActionMenu] = useState(null);

  // Edit State
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.action-menu-container')) {
        setActiveActionMenu(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await dataService.getProducts();
      setProducts(response.data);
      const allCategories = [...new Set(response.data.map(p => p.category))];
      const initialExpanded = allCategories.reduce((acc, cat) => ({...acc, [cat]: true}), {});
      setExpandedCategories(initialExpanded);
    } catch (error) {
      toast.error("Failed to load products");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setActiveActionMenu(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setActiveActionMenu(null);
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (formData) => {
    setSaving(true);
    try {
      if (editingProduct?.id) {
        await dataService.updateProduct(editingProduct.id, formData);
        toast.success("Product updated successfully");
      } else {
        await dataService.createProduct(formData);
        toast.success("Product created successfully");
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (error) {
      console.error("Save Error:", error);
      const msg = error.response?.data?.detail || error.message;
      toast.error(editingProduct ? `Update failed: ${msg}` : `Creation failed: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await dataService.deleteProduct(id);
        toast.success("Product deleted successfully");
        fetchProducts();
      } catch (error) {
        console.error("Delete Error:", error);
        toast.error("Failed to delete product");
      }
    }
    setActiveActionMenu(null);
  };

  const toggleCategory = (category) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  const filteredProducts = products.filter(p => 
    p.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const groupedProducts = filteredProducts.reduce((acc, product) => {
    const cat = product.category || 'Uncategorized';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(product);
    return acc;
  }, {});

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
          <h1 className="text-2xl font-bold text-gray-800">Products</h1>
          <p className="text-gray-500">Manage your inventory and stock</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 transition flex items-center gap-2"
        >
          <Plus size={20} />
          Add Product
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
          <input 
            type="text"
            placeholder="Search products by name or category..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">
          <Filter size={18} />
          <span>Filter</span>
        </button>
      </div>

      {/* Category Accordions */}
      <div className="space-y-4">
        {Object.keys(groupedProducts).length > 0 ? (
          Object.entries(groupedProducts).map(([category, categoryProducts]) => (
            <div key={category} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-visible">
              {/* Accordion Header */}
              <button 
                onClick={() => toggleCategory(category)}
                className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition rounded-t-xl"
              >
                <div className="flex items-center gap-3">
                  {expandedCategories[category] ? (
                    <ChevronDown size={20} className="text-gray-500" />
                  ) : (
                    <ChevronRight size={20} className="text-gray-500" />
                  )}
                  <h3 className="font-bold text-gray-800 text-lg">{category}</h3>
                  <span className="bg-gray-200 text-gray-700 text-xs px-2 py-0.5 rounded-full">
                    {categoryProducts.length} items
                  </span>
                </div>
              </button>

              {/* Accordion Content (Table) */}
              {expandedCategories[category] && (
                <div className="overflow-x-visible">
                  <table className="w-full text-left">
                    <thead className="bg-white border-b border-gray-100">
                      <tr>
                        <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                        <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Size</th>
                        <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Base Price</th>
                        <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">GST</th>
                        <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Price</th>
                        <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Stock</th>
                        <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {categoryProducts.map((product) => {
                        const pPrice = parseFloat(product.price) || 0;
                        const pGST = parseFloat(product.GST) || 0;
                        const totalPrice = pPrice + (pPrice * pGST / 100);
                        
                        return (
                          <tr key={product.id} className="hover:bg-gray-50 transition group">
                            <td className="px-6 py-3">
                              <div className="flex items-center gap-4">
                                <div className="h-10 w-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 shrink-0 overflow-hidden border border-gray-200">
                                  {product.photoURL ? (
                                    <img src={product.photoURL} alt="" className="h-full w-full object-cover" />
                                  ) : (
                                    <Package size={20} />
                                  )}
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900 leading-none mb-1">{product.itemName}</p>
                                  <p className="text-[11px] text-gray-500">
                                    {product.itemNumber ? `${product.itemNumber} • ` : ''} 
                                    {product.packagingUnit || 'Unit'}
                                  </p>
                                  {product.hsnCode && <p className="text-[10px] text-gray-400 uppercase">HSN: {product.hsnCode}</p>}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-3 text-sm text-gray-600">{product.size || '-'}</td>
                            <td className="px-6 py-3 text-sm text-gray-600">₹{product.price}</td>
                            <td className="px-6 py-3 text-sm text-gray-600">{product.GST}%</td>
                            <td className="px-6 py-3 text-sm font-bold text-primary-700">₹{totalPrice.toFixed(2)}</td>
                            <td className="px-6 py-3">
                              <span className={`text-sm font-medium ${product.stock < 10 ? 'text-red-600' : 'text-gray-700'}`}>
                                {product.stock}
                              </span>
                            </td>
                            <td className="px-6 py-3 text-right relative action-menu-container">
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveActionMenu(activeActionMenu === product.id ? null : product.id);
                                }}
                                className={`text-gray-400 hover:text-primary-600 p-1 rounded-full transition ${activeActionMenu === product.id ? 'bg-primary-50 text-primary-600' : ''}`}
                              >
                                <MoreVertical size={18} />
                              </button>
                              
                              {/* Dropdown Menu */}
                              {activeActionMenu === product.id && (
                                <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-xl border border-gray-100 z-50 overflow-hidden">
                                  <button 
                                    onClick={() => openEditModal(product)}
                                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                  >
                                    <Edit size={14} /> Edit
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteProduct(product.id)}
                                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                  >
                                    <Trash2 size={14} /> Delete
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200">
            <Package size={48} className="mx-auto mb-3 text-gray-300" />
            <p>No products found.</p>
          </div>
        )}
      </div>

      {/* Product Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold text-gray-800">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <X size={20} />
              </button>
            </div>
            
            <ProductForm 
              initialData={editingProduct} 
              onSubmit={handleSaveProduct}
              onCancel={() => setIsModalOpen(false)}
              isSubmitting={saving}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
