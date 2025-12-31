
import React, { useState, useMemo, useRef } from 'react';
import { useBrewStore } from '../store';
import { Product, OrderStatus } from '../types';
import { CATEGORIES } from '../constants';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const AdminView: React.FC = () => {
  const { products, orders, updateProduct, deleteProduct, addProduct } = useBrewStore();
  const [activeTab, setActiveTab] = useState<'analytics' | 'products'>('analytics');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Simple Analytics
  const stats = useMemo(() => {
    const totalSales = orders.reduce((sum, o) => sum + o.totalPrice, 0);
    const orderCount = orders.length;
    
    const productSales: Record<string, number> = {};
    orders.forEach(o => {
        o.items.forEach(item => {
            productSales[item.name] = (productSales[item.name] || 0) + item.quantity;
        });
    });

    const topProducts = Object.entries(productSales)
        .map(([name, qty]) => ({ name, qty }))
        .sort((a, b) => b.qty - a.qty)
        .slice(0, 5);

    return { totalSales, orderCount, topProducts };
  }, [orders]);

  const COLORS = ['#8B4513', '#A0522D', '#D2691E', '#CD853F', '#F4A460'];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingProduct) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingProduct({
          ...editingProduct,
          image: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Owner Dashboard</h1>
        <div className="flex bg-gray-200 p-1 rounded-lg">
            <button 
                onClick={() => setActiveTab('analytics')}
                className={`px-6 py-2 rounded-md font-semibold transition-all ${activeTab === 'analytics' ? 'bg-white shadow-sm text-amber-800' : 'text-gray-500'}`}
            >
                Analytics
            </button>
            <button 
                onClick={() => setActiveTab('products')}
                className={`px-6 py-2 rounded-md font-semibold transition-all ${activeTab === 'products' ? 'bg-white shadow-sm text-amber-800' : 'text-gray-500'}`}
            >
                Products
            </button>
        </div>
      </div>

      {activeTab === 'analytics' ? (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-8 rounded-3xl shadow-sm border">
                    <p className="text-gray-500 font-medium mb-1">Total Revenue</p>
                    <p className="text-4xl font-black text-amber-900">RM {stats.totalSales.toFixed(2)}</p>
                    <p className="text-green-500 text-sm font-bold mt-2">↑ 12% from last week</p>
                </div>
                <div className="bg-white p-8 rounded-3xl shadow-sm border">
                    <p className="text-gray-500 font-medium mb-1">Total Orders</p>
                    <p className="text-4xl font-black text-gray-800">{stats.orderCount}</p>
                    <p className="text-gray-400 text-sm mt-2">All time cumulative</p>
                </div>
                <div className="bg-white p-8 rounded-3xl shadow-sm border">
                    <p className="text-gray-500 font-medium mb-1">Avg. Order Value</p>
                    <p className="text-4xl font-black text-blue-900">RM {(stats.totalSales / (stats.orderCount || 1)).toFixed(2)}</p>
                    <p className="text-gray-400 text-sm mt-2">High performance</p>
                </div>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border">
                <h3 className="text-xl font-bold mb-8">Best Selling Items</h3>
                <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={stats.topProducts}>
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="qty">
                                {stats.topProducts.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
                <h3 className="text-lg font-bold">Manage Products</h3>
                <button 
                    onClick={() => setEditingProduct({ id: '', name: '', price: 0, category: CATEGORIES[0], isAvailable: true })}
                    className="px-4 py-2 bg-amber-800 text-white rounded-xl font-bold hover:bg-amber-900"
                >
                    + Add Product
                </button>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                        <tr>
                            <th className="px-6 py-4">Product</th>
                            <th className="px-6 py-4">Category</th>
                            <th className="px-6 py-4">Price</th>
                            <th className="px-6 py-4">Availability</th>
                            <th className="px-6 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {products.map(p => (
                            <tr key={p.id} className="hover:bg-gray-50/80 transition-colors">
                                <td className="px-6 py-4 flex items-center gap-4">
                                    <img src={p.image} className="w-10 h-10 rounded-lg object-cover" />
                                    <span className="font-semibold text-gray-800">{p.name}</span>
                                </td>
                                <td className="px-6 py-4 text-gray-500">{p.category}</td>
                                <td className="px-6 py-4 font-bold">RM {p.price.toFixed(2)}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${p.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {p.isAvailable ? 'Available' : 'Out of Stock'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 flex gap-2">
                                    <button 
                                        onClick={() => setEditingProduct(p)}
                                        className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"
                                    >
                                        Edit
                                    </button>
                                    <button 
                                        onClick={() => deleteProduct(p.id)}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-lg rounded-3xl p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-6">{editingProduct.id ? 'Edit Product' : 'Add New Product'}</h2>
                
                <div className="space-y-4">
                    {/* Image Upload Section */}
                    <div className="flex flex-col items-center gap-4 p-4 border-2 border-dashed border-gray-200 rounded-2xl">
                        {editingProduct.image ? (
                            <img src={editingProduct.image} className="w-32 h-32 rounded-xl object-cover shadow-md" alt="Preview" />
                        ) : (
                            <div className="w-32 h-32 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
                                <span className="text-4xl">📸</span>
                            </div>
                        )}
                        <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            ref={fileInputRef}
                            onChange={handleImageChange}
                        />
                        <button 
                            type="button"
                            onClick={triggerFileInput}
                            className="text-sm font-bold text-amber-800 hover:text-amber-900"
                        >
                            {editingProduct.image ? 'Change Image' : 'Upload Image'}
                        </button>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                        <input 
                            type="text" 
                            className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-amber-500"
                            value={editingProduct.name}
                            onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                            <select 
                                className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-amber-500"
                                value={editingProduct.category}
                                onChange={(e) => setEditingProduct({...editingProduct, category: e.target.value})}
                            >
                                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Price (RM)</label>
                            <input 
                                type="number" 
                                className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-amber-500"
                                value={editingProduct.price}
                                onChange={(e) => setEditingProduct({...editingProduct, price: parseFloat(e.target.value)})}
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-3 pt-2">
                        <input 
                            type="checkbox" 
                            id="isAvailable"
                            className="w-5 h-5 rounded border-gray-300 text-amber-800 focus:ring-amber-500"
                            checked={editingProduct.isAvailable}
                            onChange={(e) => setEditingProduct({...editingProduct, isAvailable: e.target.checked})}
                        />
                        <label htmlFor="isAvailable" className="text-sm font-medium text-gray-700">Currently Available</label>
                    </div>
                </div>

                <div className="flex gap-4 mt-8">
                    <button 
                        onClick={() => setEditingProduct(null)}
                        className="flex-1 py-3 border border-gray-300 rounded-xl font-bold hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={() => {
                            if(editingProduct.id) {
                                updateProduct(editingProduct);
                            } else {
                                // Default image if none uploaded
                                const image = editingProduct.image || `https://picsum.photos/seed/${editingProduct.name}/200/200`;
                                addProduct({ ...editingProduct, image });
                            }
                            setEditingProduct(null);
                        }}
                        className="flex-1 py-3 bg-amber-800 text-white rounded-xl font-bold hover:bg-amber-900"
                    >
                        Save Product
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default AdminView;
