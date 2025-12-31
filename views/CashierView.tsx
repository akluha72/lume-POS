
import React, { useState } from 'react';
import { useBrewStore } from '../store';
import { Product, OrderSource, OrderItem, OrderItemCustomization } from '../types';
import { CUSTOMIZATION_OPTIONS } from '../constants';

const CashierView: React.FC = () => {
  const { products, orders, addOrder } = useBrewStore();
  const [selectedItems, setSelectedItems] = useState<OrderItem[]>([]);
  const [search, setSearch] = useState('');
  
  // Customization state
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);
  const [selectedIceCream, setSelectedIceCream] = useState(false);
  const [selectedSauce, setSelectedSauce] = useState<string | null>(null);
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) && p.isAvailable
  );

  const handleProductSelection = (product: Product) => {
    if (product.isCustomizable) {
      setCustomizingProduct(product);
      setSelectedIceCream(false);
      setSelectedSauce(null);
      setSelectedToppings([]);
    } else {
      addItemToCart(product);
    }
  };

  const addItemToCart = (product: Product, customs: OrderItemCustomization[] = []) => {
    const extraPrice = customs.reduce((sum, c) => sum + c.price, 0);
    setSelectedItems(prev => {
        if (customs.length > 0) {
          return [...prev, { 
            id: Math.random().toString(), 
            productId: product.id, 
            name: product.name, 
            quantity: 1, 
            price: product.price + extraPrice,
            customizations: customs
          }];
        }

        const existing = prev.find(i => i.productId === product.id && (!i.customizations || i.customizations.length === 0));
        if (existing) {
            return prev.map(i => i.productId === product.id && (!i.customizations || i.customizations.length === 0) 
              ? { ...i, quantity: i.quantity + 1 } 
              : i
            );
        }
        return [...prev, { id: Math.random().toString(), productId: product.id, name: product.name, quantity: 1, price: product.price }];
    });
  };

  const addCustomizedToCart = () => {
    if (!customizingProduct) return;
    const customs: OrderItemCustomization[] = [];
    if (selectedIceCream) customs.push({ type: 'Ice Cream', choice: '1 Scoop', price: CUSTOMIZATION_OPTIONS.iceCream.price });
    if (selectedSauce) customs.push({ type: 'Sauce', choice: selectedSauce, price: CUSTOMIZATION_OPTIONS.sauces.price });
    selectedToppings.forEach(t => customs.push({ type: 'Topping', choice: t, price: CUSTOMIZATION_OPTIONS.toppings.price }));
    
    addItemToCart(customizingProduct, customs);
    setCustomizingProduct(null);
  };

  const removeItem = (id: string) => {
    setSelectedItems(prev => prev.filter(i => i.id !== id));
  };

  const total = selectedItems.reduce((s, i) => s + (i.price * i.quantity), 0);

  const handleSubmit = () => {
    if (selectedItems.length === 0) return;
    addOrder(selectedItems, OrderSource.CASHIER, 'Counter');
    setSelectedItems([]);
    alert('Order created successfully!');
  };

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* Left: Product Selection */}
      <div className="w-2/3 border-r bg-white p-6 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Menu</h2>
            <div className="relative w-64">
                <input 
                    type="text" 
                    placeholder="Search product..." 
                    className="w-full pl-4 pr-10 py-2 border rounded-full text-sm outline-none focus:ring-2 focus:ring-amber-500"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map(p => (
                <button 
                    key={p.id}
                    onClick={() => handleProductSelection(p)}
                    className="p-4 border rounded-xl hover:bg-amber-50 hover:border-amber-500 transition-all text-left flex flex-col items-center gap-3 group relative"
                >
                    {p.isCustomizable && <span className="absolute top-2 right-2 bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded-full font-bold">CUSTOM</span>}
                    <img src={p.image} className="w-full h-32 object-cover rounded-lg group-hover:scale-105 transition-transform" />
                    <div className="w-full">
                        <p className="font-semibold text-gray-800 truncate">{p.name}</p>
                        <p className="text-amber-800 font-bold">RM {p.price.toFixed(2)}</p>
                    </div>
                </button>
            ))}
        </div>
      </div>

      {/* Right: Cart & Queue Summary */}
      <div className="w-1/3 bg-gray-50 p-6 flex flex-col">
        <div className="bg-white p-6 rounded-2xl shadow-sm flex flex-col flex-1">
            <h3 className="text-lg font-bold mb-4 border-b pb-4">Current Transaction</h3>
            
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                {selectedItems.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 italic">
                        <span className="text-4xl mb-2">🛒</span>
                        No items selected
                    </div>
                ) : (
                    selectedItems.map(item => (
                        <div key={item.id} className="border-b border-gray-50 pb-2">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-medium">{item.name}</p>
                                    <p className="text-xs text-gray-500">RM {item.price.toFixed(2)} x {item.quantity}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="font-bold">RM {(item.price * item.quantity).toFixed(2)}</span>
                                    <button onClick={() => removeItem(item.id)} className="text-red-400 hover:text-red-600">✕</button>
                                </div>
                            </div>
                            {item.customizations && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {item.customizations.map((c, i) => (
                                  <span key={i} className="text-[9px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">+ {c.choice}</span>
                                ))}
                              </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            <div className="border-t pt-4 space-y-3">
                <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>RM {total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-yellow-300 font-bold text-yellow-300 pt-2 border-t border-dashed">
                    <span>Total</span>
                    <span>RM {total.toFixed(2)}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-3 mt-4">
                    <button className="py-3 border border-yellow-300 text-yellow-300 font-bold rounded-xl hover:bg-yellow-300/20">DuitNow QR</button>
                    <button className="py-3 border border-yellow-300 text-yellow-300 font-bold rounded-xl hover:bg-yellow-300/20">Cash</button>
                </div>
                <button 
                    onClick={handleSubmit}
                    disabled={selectedItems.length === 0}
                    className="w-full py-4 bg-yellow-300 text-black font-bold rounded-xl shadow-lg hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Submit Order
                </button>
            </div>
        </div>
      </div>

      {/* Customization Modal */}
      {customizingProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Customize {customizingProduct.name}</h2>
              <button onClick={() => setCustomizingProduct(null)} className="text-gray-400 text-2xl">✕</button>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-gray-700 mb-2">Ice Cream (RM {CUSTOMIZATION_OPTIONS.iceCream.price.toFixed(2)})</h3>
                <label className="flex items-center gap-3 p-3 border rounded-xl cursor-pointer hover:bg-gray-50">
                  <input type="checkbox" checked={selectedIceCream} onChange={(e) => setSelectedIceCream(e.target.checked)} className="w-5 h-5 rounded border-gray-300 text-yellow-300" />
                  <span className="font-medium">Add 1 Scoop of Ice Cream</span>
                </label>
              </div>

              <div>
                <h3 className="font-bold text-gray-700 mb-2">Sauce (RM {CUSTOMIZATION_OPTIONS.sauces.price.toFixed(2)})</h3>
                <div className="grid grid-cols-2 gap-2">
                  {CUSTOMIZATION_OPTIONS.sauces.options.map(s => (
                    <button key={s} onClick={() => setSelectedSauce(selectedSauce === s ? null : s)} className={`p-3 text-sm rounded-xl border-2 transition-all ${selectedSauce === s ? 'border-yellow-300 bg-yellow-300/20 font-bold text-yellow-300' : 'border-gray-100 hover:border-gray-200'}`}>{s}</button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-bold text-gray-700 mb-2">Toppings (RM {CUSTOMIZATION_OPTIONS.toppings.price.toFixed(2)} each)</h3>
                <div className="grid grid-cols-2 gap-2">
                  {CUSTOMIZATION_OPTIONS.toppings.options.map(t => (
                    <button key={t} onClick={() => setSelectedToppings(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])} className={`p-3 text-sm text-left rounded-xl border-2 transition-all ${selectedToppings.includes(t) ? 'border-yellow-300 bg-yellow-300/20 font-bold text-yellow-300' : 'border-gray-100 hover:border-gray-200'}`}>{t}</button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-8 pt-6 border-t">
              <button onClick={() => setCustomizingProduct(null)} className="flex-1 py-3 border border-gray-300 rounded-xl font-bold">Cancel</button>
              <button onClick={addCustomizedToCart} className="flex-1 py-3 bg-yellow-300 text-black rounded-xl font-bold hover:bg-yellow-400">Add to Order (RM {(customizingProduct.price + (selectedIceCream ? CUSTOMIZATION_OPTIONS.iceCream.price : 0) + (selectedSauce ? CUSTOMIZATION_OPTIONS.sauces.price : 0) + (selectedToppings.length * CUSTOMIZATION_OPTIONS.toppings.price)).toFixed(2)})</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CashierView;
