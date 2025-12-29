import React, { useState, useEffect } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { storage } from '../services/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import toast from 'react-hot-toast';

const ProductForm = ({ initialData, onSubmit, onCancel, isSubmitting }) => {
  // Initialize form state with safe defaults
  const [formData, setFormData] = useState({
    itemName: "",
    category: "",
    price: "",
    stock: "",
    packagingUnit: "",
    hsnCode: "",
    itemNumber: "",
    size: "",
    GST: "",
    isActive: true,
    photoURL: ""
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // Load initial data if editing
  useEffect(() => {
    if (initialData) {
      setFormData({
        itemName: initialData.itemName || "",
        category: initialData.category || "",
        price: initialData.price !== undefined ? String(initialData.price) : "",
        stock: initialData.stock !== undefined ? String(initialData.stock) : "",
        packagingUnit: initialData.packagingUnit || "",
        hsnCode: initialData.hsnCode || "",
        itemNumber: initialData.itemNumber || "",
        size: initialData.size || "",
        GST: initialData.GST !== undefined ? String(initialData.GST) : "",
        isActive: initialData.isActive ?? true,
        photoURL: initialData.photoURL || ""
      });
      setImagePreview(initialData.photoURL || null);
    }
  }, [initialData]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async () => {
    if (!imageFile) return formData.photoURL;
    
    try {
      setIsUploading(true);
      const safeName = imageFile.name.replace(/[^a-zA-Z0-9.]/g, '_');
      const storageRef = ref(storage, `products/${Date.now()}_${safeName}`);
      const snapshot = await uploadBytes(storageRef, imageFile);
      const url = await getDownloadURL(snapshot.ref);
      return url;
    } catch (error) {
      console.error("Upload failed:", error);
      throw error; // Re-throw to stop submission
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // 1. Upload Image First
      let finalPhotoURL = formData.photoURL;
      if (imageFile) {
        finalPhotoURL = await uploadImage();
      }

      // 2. Prepare Payload
      const payload = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        stock: parseInt(formData.stock) || 0,
        GST: parseFloat(formData.GST) || 0,
        photoURL: finalPhotoURL
      };

      // 3. Pass to parent
      await onSubmit(payload);
    } catch (error) {
      console.error("Form Submission Error:", error);
      toast.error("Failed to save product. Check console for details.");
    }
  };

  // Calculations for Preview
  const basePrice = parseFloat(formData.price) || 0;
  const gstPercent = parseFloat(formData.GST) || 0;
  const totalSellingPrice = basePrice + (basePrice * gstPercent / 100);

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-6">
      {/* Top Section: Image & Price Preview */}
      <div className="flex flex-col md:flex-row gap-6">
        {/* Image Upload */}
        <div className="w-full md:w-1/3">
          <label className="block text-sm font-medium text-gray-700 mb-2">Product Image</label>
          <label className="relative group aspect-square bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-primary-500 hover:bg-primary-50 transition overflow-hidden block">
            {imagePreview ? (
              <>
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white font-medium">
                  Change Image
                </div>
              </>
            ) : (
              <div className="text-center p-4">
                <div className="bg-white p-3 rounded-full shadow-sm inline-block mb-3">
                  <Upload size={24} className="text-gray-400" />
                </div>
                <p className="text-sm text-gray-500">Click to upload</p>
              </div>
            )}
            <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
          </label>
        </div>

        {/* Price Preview Box */}
        <div className="w-full md:w-2/3 space-y-4">
          <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-xl p-5 text-white shadow-lg">
            <p className="text-primary-100 text-sm font-medium uppercase tracking-wide">Final Selling Price</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-bold">₹{totalSellingPrice.toFixed(2)}</span>
              <span className="text-primary-200 text-sm">/ unit</span>
            </div>
            <div className="mt-4 flex gap-4 text-sm text-primary-100 border-t border-white/10 pt-3">
              <div>
                <span className="block text-xs opacity-70">Base Price</span>
                <span className="font-medium">₹{basePrice}</span>
              </div>
              <div>
                <span className="block text-xs opacity-70">GST ({gstPercent}%)</span>
                <span className="font-medium">+ ₹{(basePrice * gstPercent / 100).toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Base Price (₹)</label>
              <input 
                type="number" 
                step="0.01"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">GST (%)</label>
              <input 
                type="number" 
                step="0.01"
                min="0"
                max="100"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                value={formData.GST}
                onChange={(e) => setFormData({...formData, GST: e.target.value})}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Fields Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
          <input 
            type="text" 
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            value={formData.itemName}
            onChange={(e) => setFormData({...formData, itemName: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <input 
            type="text" 
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Item Number / SKU</label>
          <input 
            type="text" 
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            value={formData.itemNumber}
            onChange={(e) => setFormData({...formData, itemNumber: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
          <input 
            type="number" 
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            value={formData.stock}
            onChange={(e) => setFormData({...formData, stock: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Packaging Unit</label>
          <input 
            type="text" 
            placeholder="e.g. Box, Pc"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            value={formData.packagingUnit}
            onChange={(e) => setFormData({...formData, packagingUnit: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Size / Weight</label>
          <input 
            type="text" 
            placeholder="e.g. 500g, 1L"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            value={formData.size}
            onChange={(e) => setFormData({...formData, size: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">HSN Code</label>
          <input 
            type="text" 
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            value={formData.hsnCode}
            onChange={(e) => setFormData({...formData, hsnCode: e.target.value})}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
        <button 
          type="button"
          onClick={onCancel}
          className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition"
        >
          Cancel
        </button>
        <button 
          type="submit"
          disabled={isSubmitting || isUploading}
          className="px-8 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition flex items-center gap-2 shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {(isSubmitting || isUploading) && <Loader2 className="animate-spin h-4 w-4" />}
          {initialData ? "Update Product" : "Save Product"}
        </button>
      </div>
    </form>
  );
};

export default ProductForm;
