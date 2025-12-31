
import React, { useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useBrewStore } from '../store';
import { Product, OrderItem, OrderSource, OrderStatus, OrderItemCustomization } from '../types';
import { DUITNOW_QR_MOCK, CUSTOMIZATION_OPTIONS } from '../constants';

const CustomerView: React.FC = () => {
  const { products, addOrder, orders } = useBrewStore();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const table = query.get('table') || 'Takeaway';

  const [cart, setCart] = useState<OrderItem[]>([]);
  const [activeOrder, setActiveOrder] = useState<string | null>(null);
  const [view, setView] = useState<'menu' | 'cart' | 'status'>('menu');
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);
  const [selectedIceCream, setSelectedIceCream] = useState(false);
  const [selectedSauce, setSelectedSauce] = useState<string | null>(null);
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);

  const availableProducts = products.filter(p => p.isAvailable);

  const handleProductAction = (product: Product) => {
    if (product.isCustomizable) {
      setCustomizingProduct(product);
      setSelectedIceCream(false);
      setSelectedSauce(null);
      setSelectedToppings([]);
    } else {
      addToCart(product);
    }
  };

  const addToCart = (product: Product, customs: OrderItemCustomization[] = []) => {
    const extraPrice = customs.reduce((sum, c) => sum + c.price, 0);
    setCart(prev => {
      // For customized items, we always add as a new line item to keep unique options clear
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
      
      const existing = prev.find(item => item.productId === product.id && (!item.customizations || item.customizations.length === 0));
      if (existing) {
        return prev.map(item => item.productId === product.id && (!item.customizations || item.customizations.length === 0) 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
        );
      }
      return [...prev, { id: Math.random().toString(), productId: product.id, name: product.name, quantity: 1, price: product.price }];
    });
  };

  const addCustomizedToCart = () => {
    if (!customizingProduct) return;
    
    const customs: OrderItemCustomization[] = [];
    if (selectedIceCream) {
      customs.push({ type: 'Ice Cream', choice: '1 Scoop', price: CUSTOMIZATION_OPTIONS.iceCream.price });
    }
    if (selectedSauce) {
      customs.push({ type: 'Sauce', choice: selectedSauce, price: CUSTOMIZATION_OPTIONS.sauces.price });
    }
    selectedToppings.forEach(t => {
      customs.push({ type: 'Topping', choice: t, price: CUSTOMIZATION_OPTIONS.toppings.price });
    });

    addToCart(customizingProduct, customs);
    setCustomizingProduct(null);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = () => {
    const order = addOrder(cart, OrderSource.CUSTOMER_QR, table);
    setActiveOrder(order.id);
    setCart([]);
    setView('status');
  };

  const currentOrder = useMemo(() => {
    return orders.find(o => o.id === activeOrder);
  }, [orders, activeOrder]);

  if (view === 'status' && currentOrder) {
    return (
      <div className="min-h-screen bg-white max-w-md mx-auto flex flex-col p-6 text-center">
        <h2 className="text-2xl font-bold mb-4">Order Received! ☕</h2>
        <p className="text-gray-500 mb-6">Order #{currentOrder.id}</p>
        
        <div className="bg-amber-50 p-6 rounded-2xl mb-8">
            <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                currentOrder.status === OrderStatus.PENDING ? 'bg-amber-200 text-amber-800' :
                currentOrder.status === OrderStatus.PREPARING ? 'bg-blue-100 text-blue-800' :
                'bg-green-100 text-green-800'
            }`}>
                {currentOrder.status}
            </span>
            <p className="mt-4 text-sm text-gray-600">
                {currentOrder.status === OrderStatus.PENDING && 'Waiting for confirmation...'}
                {currentOrder.status === OrderStatus.PREPARING && 'Chef is crafting your order!'}
                {currentOrder.status === OrderStatus.READY && 'Ready for pickup at counter!'}
            </p>
        </div>

        <div className="mb-8 border-t pt-6">
            <p className="text-sm font-medium text-gray-500 mb-4">Scan to Pay (DuitNow QR)</p>
            <img src={DUITNOW_QR_MOCK} alt="DuitNow QR" className="w-48 h-48 mx-auto border p-2" />
            <p className="mt-4 font-bold text-xl text-amber-900">RM {currentOrder.totalPrice.toFixed(2)}</p>
        </div>

        <button 
          onClick={() => setView('menu')}
          className="mt-auto w-full py-4 bg-amber-800 text-white font-bold rounded-xl"
        >
          Back to Menu
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto pb-24">
      {/* Header */}
      <header className="bg-amber-800 text-white p-6 rounded-b-3xl shadow-lg">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-2xl font-bold">BrewPOS</h1>
          <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium uppercase">Table {table}</span>
        </div>
        <p className="text-amber-100/80 text-sm">Artisan coffee and pastries</p>
      </header>

      {/* Menu Navigation */}
      <div className="px-4 mt-6">
        <div className="flex space-x-2 overflow-x-auto pb-4 no-scrollbar">
          {['All', 'Coffee', 'Tea', 'Pastry', 'Mains', 'Custom'].map(cat => (
            <button key={cat} className="whitespace-nowrap px-4 py-2 rounded-full bg-white border text-sm font-medium hover:border-amber-800 hover:text-amber-800">
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product List */}
      <div className="px-4 space-y-4">
        {availableProducts.map(product => (
          <div key={product.id} className="bg-white p-3 rounded-2xl flex items-center shadow-sm border border-gray-100">
            <img src={product.image} className="w-20 h-20 rounded-xl object-cover" alt={product.name} />
            <div className="ml-4 flex-1">
              <h3 className="font-semibold text-gray-800">{product.name}</h3>
              <p className="text-sm text-gray-500">{product.category}</p>
              <p className="text-amber-900 font-bold mt-1">RM {product.price.toFixed(2)}</p>
            </div>
            <button 
                onClick={() => handleProductAction(product)}
                className="px-4 h-10 bg-amber-50 text-amber-800 rounded-full flex items-center justify-center font-bold hover:bg-amber-800 hover:text-white transition-colors"
            >
              {product.isCustomizable ? 'Build' : '+'}
            </button>
          </div>
        ))}
      </div>

      {/* Customization Modal */}
      {customizingProduct && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 h-[90vh] overflow-y-auto flex flex-col shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Customize {customizingProduct.name}</h2>
              <button onClick={() => setCustomizingProduct(null)} className="text-gray-400 text-xl">✕</button>
            </div>

            <div className="space-y-6 flex-1 pb-6">
              {/* Ice Cream Section */}
              <section>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">Add-ons</h3>
                <label className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all cursor-pointer ${selectedIceCream ? 'border-amber-500 bg-amber-50' : 'border-gray-100'}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🍦</span>
                    <div>
                      <p className="font-bold">{CUSTOMIZATION_OPTIONS.iceCream.name}</p>
                      <p className="text-xs text-amber-700">+RM {CUSTOMIZATION_OPTIONS.iceCream.price.toFixed(2)}</p>
                    </div>
                  </div>
                  <input type="checkbox" checked={selectedIceCream} onChange={(e) => setSelectedIceCream(e.target.checked)} className="w-6 h-6 rounded-full border-gray-300 text-amber-800 focus:ring-amber-500" />
                </label>
              </section>

              {/* Sauce Section */}
              <section>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">Pick a Sauce (+RM {CUSTOMIZATION_OPTIONS.sauces.price.toFixed(2)})</h3>
                <div className="grid grid-cols-2 gap-2">
                  {CUSTOMIZATION_OPTIONS.sauces.options.map(sauce => (
                    <button 
                      key={sauce}
                      onClick={() => setSelectedSauce(selectedSauce === sauce ? null : sauce)}
                      className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all ${selectedSauce === sauce ? 'border-amber-500 bg-amber-50 text-amber-900' : 'border-gray-100 text-gray-600'}`}
                    >
                      {sauce}
                    </button>
                  ))}
                </div>
              </section>

              {/* Toppings Section */}
              <section>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">Toppings (+RM {CUSTOMIZATION_OPTIONS.toppings.price.toFixed(2)} each)</h3>
                <div className="grid grid-cols-2 gap-2">
                  {CUSTOMIZATION_OPTIONS.toppings.options.map(topping => (
                    <button 
                      key={topping}
                      onClick={() => setSelectedToppings(prev => prev.includes(topping) ? prev.filter(t => t !== topping) : [...prev, topping])}
                      className={`p-3 rounded-xl border-2 text-sm font-semibold text-left transition-all ${selectedToppings.includes(topping) ? 'border-amber-500 bg-amber-50 text-amber-900' : 'border-gray-100 text-gray-600'}`}
                    >
                      {topping}
                    </button>
                  ))}
                </div>
              </section>
            </div>

            <div className="pt-4 border-t sticky bottom-0 bg-white">
              <button 
                onClick={addCustomizedToCart}
                className="w-full py-4 bg-amber-800 text-white font-bold rounded-2xl shadow-lg hover:bg-amber-900 flex justify-between px-6"
              >
                <span>Add to Order</span>
                <span>RM {(customizingProduct.price + (selectedIceCream ? CUSTOMIZATION_OPTIONS.iceCream.price : 0) + (selectedSauce ? CUSTOMIZATION_OPTIONS.sauces.price : 0) + (selectedToppings.length * CUSTOMIZATION_OPTIONS.toppings.price)).toFixed(2)}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Cart Bar */}
      {cart.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm">
          <button 
            onClick={() => setView('cart')}
            className="w-full bg-amber-800 text-white p-4 rounded-2xl flex justify-between items-center shadow-2xl"
          >
            <div className="flex items-center">
                <span className="bg-white/20 w-8 h-8 rounded-lg flex items-center justify-center mr-3 font-bold">{cart.reduce((a, b) => a + b.quantity, 0)}</span>
                <span className="font-bold">View Cart</span>
            </div>
            <span className="text-lg font-bold">RM {cartTotal.toFixed(2)}</span>
          </button>
        </div>
      )}

      {/* Cart Modal Overlay */}
      {view === 'cart' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end">
          <div className="bg-white w-full max-w-md mx-auto rounded-t-3xl p-6 h-[80vh] flex flex-col shadow-2xl">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Your Order</h2>
                <button onClick={() => setView('menu')} className="text-gray-400 hover:text-black">✕</button>
            </div>
            
            <div className="flex-1 overflow-auto space-y-4 pr-2">
                {cart.map(item => (
                    <div key={item.id} className="p-3 bg-gray-50 rounded-xl">
                        <div className="flex justify-between items-start mb-1">
                            <div>
                                <p className="font-semibold">{item.name}</p>
                                <p className="text-xs text-gray-500">RM {item.price.toFixed(2)} × {item.quantity}</p>
                            </div>
                            <button onClick={() => removeFromCart(item.id)} className="text-red-400 text-sm font-medium">Remove</button>
                        </div>
                        {item.customizations && item.customizations.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {item.customizations.map((c, i) => (
                              <span key={i} className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-medium">
                                + {c.choice}
                              </span>
                            ))}
                          </div>
                        )}
                    </div>
                ))}
            </div>

            <div className="border-t pt-6 space-y-4">
                <div className="flex justify-between items-center">
                    <span className="text-gray-500">Total</span>
                    <span className="text-2xl font-bold text-amber-900">RM {cartTotal.toFixed(2)}</span>
                </div>
                <button 
                    onClick={handleCheckout}
                    className="w-full py-4 bg-amber-800 text-white font-bold rounded-xl shadow-lg hover:bg-amber-900"
                >
                    Confirm & Order
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerView;
