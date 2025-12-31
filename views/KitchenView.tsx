
import React from 'react';
import { useBrewStore } from '../store';
import { OrderStatus, OrderSource } from '../types';

const KitchenView: React.FC = () => {
  const { orders, updateOrderStatus } = useBrewStore();

  const activeOrders = orders.filter(o => 
    o.status === OrderStatus.PENDING || o.status === OrderStatus.PREPARING
  );

  const getTimeAgo = (isoString: string) => {
    const diff = Math.floor((new Date().getTime() - new Date(isoString).getTime()) / 60000);
    return `${diff}m ago`;
  };

  return (
    <div className="p-8 h-full bg-slate-900 min-h-[calc(100vh-64px)]">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-black text-yellow-300 flex items-center gap-3">
          <span className="w-4 h-4 bg-green-500 rounded-full animate-pulse"></span>
          KITCHEN DISPLAY
        </h2>
        <div className="text-yellow-300 font-medium">
            Active Orders: <span className="text-yellow-300 font-bold">{activeOrders.length}</span>
        </div>
      </div>

      {activeOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-96 text-yellow-300">
            <span className="text-6xl mb-4">💤</span>
            <p className="text-xl text-yellow-300">No active orders. Take a breather!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 auto-rows-max">
          {activeOrders.map(order => (
            <div 
                key={order.id} 
                className={`flex flex-col bg-slate-800 border-2 rounded-3xl overflow-hidden shadow-2xl transition-all ${
                    order.status === OrderStatus.PREPARING ? 'border-yellow-300 shadow-yellow-300/20' : 'border-yellow-300'
                }`}
            >
              <div className={`p-4 flex justify-between items-center ${
                  order.status === OrderStatus.PREPARING ? 'bg-yellow-300/20' : 'bg-yellow-300/20'
              }`}>
                <div>
                    <h3 className="text-yellow-300 font-black text-xl">#{order.id}</h3>
                    <p className="text-yellow-300 text-xs font-bold uppercase">{order.tableNumber || 'Counter'}</p>
                </div>
                <div className="text-right">
                    <p className="text-yellow-300/60 text-xs">{getTimeAgo(order.createdAt)}</p>
                    <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-white uppercase tracking-widest">
                        {order.source === OrderSource.CUSTOMER_QR ? 'Mobile QR' : 'POS'}
                    </span>
                </div>
              </div>

              <div className="p-6 flex-1 space-y-4">
                {order.items.map(item => (
                    <div key={item.id} className="flex flex-col gap-1">
                        <div className="flex items-center gap-3">
                            <span className="w-7 h-7 flex items-center justify-center bg-slate-700 rounded-lg text-white font-black text-sm">
                                {item.quantity}
                            </span>
                            <span className="text-yellow-300 font-bold">
                                {item.name}
                            </span>
                        </div>
                        {item.customizations && item.customizations.length > 0 && (
                          <div className="ml-10 flex flex-col gap-0.5">
                            {item.customizations.map((c, idx) => (
                              <span key={idx} className="text-xs text-yellow-300 font-medium">
                                + {c.choice}
                              </span>
                            ))}
                          </div>
                        )}
                    </div>
                ))}
              </div>

              <div className="p-4 bg-slate-850 border-t border-slate-700 grid grid-cols-1 gap-2">
                {order.status === OrderStatus.PENDING ? (
                    <button 
                        onClick={() => updateOrderStatus(order.id, OrderStatus.PREPARING)}
                        className="w-full py-4 bg-yellow-300 hover:bg-yellow-400 text-black font-black rounded-xl uppercase tracking-wider transition-colors"
                    >
                        Start Preparing
                    </button>
                ) : (
                    <button 
                        onClick={() => updateOrderStatus(order.id, OrderStatus.READY)}
                        className="w-full py-4 bg-yellow-300 hover:bg-yellow-400 text-black font-black rounded-xl uppercase tracking-wider transition-colors"
                    >
                        Mark as Ready
                    </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default KitchenView;
