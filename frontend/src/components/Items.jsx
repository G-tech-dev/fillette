import { useEffect, useState } from "react";
import api from "../api";
import { 
  Plus, 
  Trash2, 
  ShoppingCart, 
  X, 
  Minus, 
  Plus as PlusIcon,
  User,
  Package,
  DollarSign,
  Calendar,
  Receipt,
  CheckCircle,
  AlertCircle
} from "lucide-react";

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [selectedItem, setSelectedItem] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [saleSuccess, setSaleSuccess] = useState(false);

  const fetchData = async () => {
    try {
      const [salesRes, itemsRes] = await Promise.all([
        api.get("/sales"),
        api.get("/items")
      ]);
      setSales(salesRes.data);
      setItems(itemsRes.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addToCart = () => {
    if (!selectedItem || quantity <= 0) return;
    
    const item = items.find(i => i._id === selectedItem);
    if (!item) return;
    
    if (quantity > item.Quantity) {
      alert(`Insufficient stock! Available: ${item.Quantity}`);
      return;
    }
    
    const existingItem = cart.find(c => c.item_id === selectedItem);
    if (existingItem) {
      if (existingItem.QuantitySold + quantity > item.Quantity) {
        alert(`Insufficient stock! Available: ${item.Quantity}`);
        return;
      }
      setCart(cart.map(c => 
        c.item_id === selectedItem 
          ? { ...c, QuantitySold: c.QuantitySold + quantity, SubTotalPrice: (c.QuantitySold + quantity) * item.UnitPrice }
          : c
      ));
    } else {
      setCart([...cart, {
        item_id: item._id,
        ItemName: item.ItemName,
        QuantitySold: quantity,
        UnitPrice: item.UnitPrice,
        SubTotalPrice: quantity * item.UnitPrice
      }]);
    }
    
    setSelectedItem("");
    setQuantity(1);
  };

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const updateQuantity = (index, newQuantity) => {
    if (newQuantity < 1) return;
    const item = cart[index];
    const originalItem = items.find(i => i._id === item.item_id);
    if (newQuantity > originalItem.Quantity) {
      alert(`Insufficient stock! Available: ${originalItem.Quantity}`);
      return;
    }
    const newCart = [...cart];
    newCart[index].QuantitySold = newQuantity;
    newCart[index].SubTotalPrice = newQuantity * newCart[index].UnitPrice;
    setCart(newCart);
  };

  const handleSubmitSale = async () => {
    if (!customerName.trim()) {
      alert("Please enter customer name");
      return;
    }
    if (cart.length === 0) {
      alert("Please add items to the sale");
      return;
    }
    
    try {
      await api.post("/sales", {
        CustomerName: customerName,
        CustomerPhone: customerPhone,
        PaymentMethod: paymentMethod,
        items: cart.map(item => ({
          item_id: item.item_id,
          QuantitySold: item.QuantitySold
        }))
      });
      
      setSaleSuccess(true);
      setTimeout(() => {
        setShowModal(false);
        setCart([]);
        setCustomerName("");
        setCustomerPhone("");
        setPaymentMethod("cash");
        setSaleSuccess(false);
        fetchData();
      }, 1500);
    } catch (err) {
      alert(err.response?.data?.msg || "Error processing sale");
    }
  };

  const viewSaleDetails = async (saleId) => {
    try {
      const res = await api.get(`/sales/${saleId}`);
      setSelectedSale(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.SubTotalPrice, 0);
  const todaySales = sales.filter(sale => new Date(sale.SaleDate).toDateString() === new Date().toDateString());
  const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.TotalPrice, 0);

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-black tracking-tighter">SALES</h1>
        <div className="w-16 h-1 bg-black mt-2"></div>
        <p className="text-gray-500 mt-2 font-mono text-sm">MANAGE TRANSACTIONS</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#000]">
          <div className="flex items-center justify-between mb-2">
            <ShoppingCart size={24} className="text-emerald-500" />
            <span className="text-3xl font-black">{todaySales.length}</span>
          </div>
          <p className="text-gray-500 text-xs font-mono">TODAY'S SALES</p>
        </div>
        
        <div className="border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#000]">
          <div className="flex items-center justify-between mb-2">
            <DollarSign size={24} className="text-blue-500" />
            <span className="text-2xl font-black">RWF {todayRevenue.toLocaleString()}</span>
          </div>
          <p className="text-gray-500 text-xs font-mono">TODAY'S REVENUE</p>
        </div>
        
        <div className="border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#000]">
          <div className="flex items-center justify-between mb-2">
            <Receipt size={24} className="text-purple-500" />
            <span className="text-3xl font-black">{sales.length}</span>
          </div>
          <p className="text-gray-500 text-xs font-mono">TOTAL SALES</p>
        </div>
        
        <div className="border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#000]">
          <div className="flex items-center justify-between mb-2">
            <DollarSign size={24} className="text-amber-500" />
            <span className="text-2xl font-black">RWF {sales.reduce((sum, sale) => sum + sale.TotalPrice, 0).toLocaleString()}</span>
          </div>
          <p className="text-gray-500 text-xs font-mono">TOTAL REVENUE</p>
        </div>
      </div>

      {/* New Sale Button */}
      <div className="mb-6 flex justify-end">
        <button
          onClick={() => setShowModal(true)}
          className="bg-black text-white px-6 py-3 font-bold flex items-center gap-2 hover:bg-gray-800 transition-colors shadow-[4px_4px_0_0_#10b981]"
        >
          <Plus size={18} /> NEW SALE
        </button>
      </div>

      {/* Sales Table */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="border-2 border-black bg-white shadow-[4px_4px_0_0_#000] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-black">
                <tr>
                  <th className="p-3 text-white font-mono text-sm">INVOICE</th>
                  <th className="p-3 text-white font-mono text-sm">DATE</th>
                  <th className="p-3 text-white font-mono text-sm">CUSTOMER</th>
                  <th className="p-3 text-white font-mono text-sm">ITEMS</th>
                  <th className="p-3 text-white font-mono text-sm">TOTAL</th>
                  <th className="p-3 text-white font-mono text-sm">STATUS</th>
                  <th className="p-3 text-white font-mono text-sm">ACTION</th>
                </tr>
              </thead>
              <tbody>
                {sales.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-gray-400 font-mono">
                      No sales recorded
                    </td>
                  </tr>
                ) : (
                  sales.map((sale, index) => (
                    <tr key={sale._id} className="border-t border-gray-200 hover:bg-gray-50 transition-colors">
                      <td className="p-3 font-mono text-sm font-bold">#{(index + 1).toString().padStart(4, '0')}</td>
                      <td className="p-3 font-mono text-sm">{new Date(sale.SaleDate).toLocaleDateString()}</td>
                      <td className="p-3 font-bold text-sm">{sale.CustomerName}</td>
                      <td className="p-3 text-gray-600 text-sm">{sale.items?.length || 0} items</td>
                      <td className="p-3 font-mono text-sm font-bold">RWF {sale.TotalPrice.toLocaleString()}</td>
                      <td className="p-3">
                        <span className="text-xs font-bold bg-emerald-100 text-emerald-700 px-2 py-1 border border-emerald-300">
                          COMPLETED
                        </span>
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => viewSaleDetails(sale._id)}
                          className="px-3 py-1 border-2 border-black text-sm font-bold hover:bg-black hover:text-white transition-colors"
                        >
                          VIEW
                        </button>
                       </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sale Details Modal */}
      {selectedSale && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-white border-2 border-black shadow-[8px_8px_0_0_#000] w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="bg-black p-4 flex justify-between items-center sticky top-0">
              <div className="flex items-center gap-3">
                <Receipt className="text-white" size={20} />
                <h2 className="text-white font-black text-xl">SALE DETAILS</h2>
              </div>
              <button onClick={() => setSelectedSale(null)} className="text-white hover:text-gray-300">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Invoice Header */}
              <div className="border-2 border-gray-200 p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-500 text-xs font-mono">INVOICE NUMBER</p>
                    <p className="font-mono text-sm font-bold">#INV-{selectedSale.sale._id.slice(-6)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs font-mono">DATE</p>
                    <p className="font-mono text-sm">{new Date(selectedSale.sale.SaleDate).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs font-mono">CUSTOMER</p>
                    <p className="font-bold text-sm">{selectedSale.sale.CustomerName}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs font-mono">RECORDED BY</p>
                    <p className="text-sm">{selectedSale.sale.user_id?.UserName || "System"}</p>
                  </div>
                </div>
              </div>
              
              {/* Items Table */}
              <div>
                <h3 className="font-black mb-3">ITEMS SOLD</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-2 border-gray-200">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="p-2 text-xs font-mono">ITEM</th>
                        <th className="p-2 text-xs font-mono">QTY</th>
                        <th className="p-2 text-xs font-mono">UNIT PRICE</th>
                        <th className="p-2 text-xs font-mono">SUBTOTAL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedSale.details.map((detail, idx) => (
                        <tr key={idx} className="border-t border-gray-200">
                          <td className="p-2 text-sm">{detail.ItemName}</td>
                          <td className="p-2 text-sm font-mono">{detail.QuantitySold}</td>
                          <td className="p-2 text-sm font-mono">RWF {detail.UnitPriceAtSale.toLocaleString()}</td>
                          <td className="p-2 text-sm font-mono font-bold">RWF {detail.SubTotalPrice.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td colSpan="3" className="p-2 text-right font-black">TOTAL:</td>
                        <td className="p-2 font-black text-emerald-600">RWF {selectedSale.sale.TotalPrice.toLocaleString()}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
              
              <div className="flex justify-end">
                <button
                  onClick={() => setSelectedSale(null)}
                  className="px-6 py-2 border-2 border-black font-bold hover:bg-black hover:text-white transition-colors"
                >
                  CLOSE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Sale Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black shadow-[8px_8px_0_0_#000] w-full max-w-5xl max-h-[90vh] overflow-y-auto">
            {saleSuccess ? (
              <div className="flex flex-col items-center justify-center p-12 min-h-[400px]">
                <div className="w-20 h-20 bg-emerald-100 border-2 border-emerald-500 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="text-emerald-500" size={48} />
                </div>
                <h2 className="text-2xl font-black mb-2">SALE COMPLETED!</h2>
                <p className="text-gray-500 font-mono text-sm">Transaction recorded successfully</p>
              </div>
            ) : (
              <>
                <div className="bg-black p-4 flex justify-between items-center sticky top-0">
                  <div className="flex items-center gap-3">
                    <ShoppingCart className="text-white" size={20} />
                    <h2 className="text-white font-black text-xl">NEW SALE</h2>
                  </div>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setCart([]);
                      setCustomerName("");
                      setCustomerPhone("");
                    }}
                    className="text-white hover:text-gray-300"
                  >
                    <X size={20} />
                  </button>
                </div>
                
                <div className="p-6 space-y-6">
                  {/* Customer Information */}
                  <div className="border-2 border-gray-200 p-4">
                    <h3 className="font-black mb-4 flex items-center gap-2">
                      <User size={18} /> CUSTOMER INFORMATION
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-mono font-bold mb-1">CUSTOMER NAME *</label>
                        <input
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="w-full border-2 border-gray-200 p-2 outline-none focus:border-black font-mono text-sm"
                          placeholder="Enter customer name"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-bold mb-1">PHONE NUMBER</label>
                        <input
                          type="tel"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          className="w-full border-2 border-gray-200 p-2 outline-none focus:border-black font-mono text-sm"
                          placeholder="Optional"
                        />
                      </div>
                    </div>
                  </div>
                  
                  {/* Add Items */}
                  <div className="border-2 border-gray-200 p-4">
                    <h3 className="font-black mb-4 flex items-center gap-2">
                      <Package size={18} /> ADD ITEMS
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-xs font-mono font-bold mb-1">SELECT ITEM</label>
                        <select
                          value={selectedItem}
                          onChange={(e) => setSelectedItem(e.target.value)}
                          className="w-full border-2 border-gray-200 p-2 outline-none focus:border-black font-mono text-sm bg-white"
                        >
                          <option value="">Choose an item...</option>
                          {items.filter(i => i.Quantity > 0).map(item => (
                            <option key={item._id} value={item._id}>
                              {item.ItemName} - RWF {item.UnitPrice.toLocaleString()} (Stock: {item.Quantity})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <label className="block text-xs font-mono font-bold mb-1">QUANTITY</label>
                          <input
                            type="number"
                            value={quantity}
                            onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                            min="1"
                            className="w-full border-2 border-gray-200 p-2 outline-none focus:border-black font-mono text-sm"
                          />
                        </div>
                        <button
                          onClick={addToCart}
                          className="mt-6 px-4 bg-black text-white font-bold hover:bg-gray-800 transition-colors"
                        >
                          <PlusIcon size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Shopping Cart */}
                  <div className="border-2 border-gray-200 p-4">
                    <h3 className="font-black mb-4 flex items-center gap-2">
                      <ShoppingCart size={18} /> CART
                    </h3>
                    {cart.length === 0 ? (
                      <div className="text-center py-8 text-gray-400">
                        <ShoppingCart className="mx-auto mb-2" size={48} />
                        <p className="font-mono text-sm">Cart is empty</p>
                      </div>
                    ) : (
                      <>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left">
                            <thead className="bg-gray-100">
                              <tr>
                                <th className="p-2 text-xs font-mono">ITEM</th>
                                <th className="p-2 text-xs font-mono">QTY</th>
                                <th className="p-2 text-xs font-mono">PRICE</th>
                                <th className="p-2 text-xs font-mono">SUBTOTAL</th>
                                <th className="p-2 text-xs font-mono"></th>
                              </tr>
                            </thead>
                            <tbody>
                              {cart.map((item, idx) => (
                                <tr key={idx} className="border-t border-gray-200">
                                  <td className="p-2 text-sm">{item.ItemName}</td>
                                  <td className="p-2">
                                    <div className="flex items-center gap-2">
                                      <button
                                        onClick={() => updateQuantity(idx, item.QuantitySold - 1)}
                                        className="p-1 border border-gray-300 hover:bg-gray-100"
                                      >
                                        <Minus size={12} />
                                      </button>
                                      <span className="font-mono text-sm w-12 text-center">{item.QuantitySold}</span>
                                      <button
                                        onClick={() => updateQuantity(idx, item.QuantitySold + 1)}
                                        className="p-1 border border-gray-300 hover:bg-gray-100"
                                      >
                                        <PlusIcon size={12} />
                                      </button>
                                    </div>
                                   </td>
                                  <td className="p-2 font-mono text-sm">RWF {item.UnitPrice.toLocaleString()}</td>
                                  <td className="p-2 font-mono text-sm font-bold">RWF {item.SubTotalPrice.toLocaleString()}</td>
                                  <td className="p-2">
                                    <button onClick={() => removeFromCart(idx)} className="text-red-500 hover:text-red-700">
                                      <Trash2 size={16} />
                                    </button>
                                   </td>
                                 </tr>
                              ))}
                            </tbody>
                            <tfoot className="bg-gray-50 border-t-2 border-gray-200">
                              <tr>
                                <td colSpan="3" className="p-2 text-right font-black">TOTAL:</td>
                                <td className="p-2 font-black text-xl text-emerald-600">RWF {totalAmount.toLocaleString()}</td>
                                <td></td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      </>
                    )}
                  </div>
                  
                  {/* Payment Method */}
                  <div className="border-2 border-gray-200 p-4">
                    <h3 className="font-black mb-4">PAYMENT METHOD</h3>
                    <div className="flex gap-4">
                      {["cash", "card", "mobile"].map((method) => (
                        <label key={method} className="flex items-center gap-2">
                          <input
                            type="radio"
                            value={method}
                            checked={paymentMethod === method}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="w-4 h-4"
                          />
                          <span className="font-mono text-sm uppercase">{method}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <button
                      onClick={handleSubmitSale}
                      disabled={cart.length === 0 || !customerName}
                      className="flex-1 bg-black text-white py-3 font-bold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      COMPLETE SALE
                    </button>
                    <button
                      onClick={() => {
                        setShowModal(false);
                        setCart([]);
                        setCustomerName("");
                        setCustomerPhone("");
                      }}
                      className="flex-1 border-2 border-gray-300 py-3 font-bold hover:bg-gray-100 transition-colors"
                    >
                      CANCEL
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}