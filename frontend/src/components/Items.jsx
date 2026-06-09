import { useEffect, useState } from "react";
import api from "../api";
import { Plus, Edit, Trash2, Search, X, Package } from "lucide-react";

export default function Items() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    ItemName: "",
    Specification: "",
    UnitMeasure: "",
    Quantity: 0,
    UnitPrice: 0,
    TotalQuantity: 0
  });

  const fetchItems = async () => {
    try {
      const res = await api.get("/items");
      setItems(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/items/${editingItem._id}`, formData);
      } else {
        await api.post("/items", formData);
      }
      fetchItems();
      setShowModal(false);
      resetForm();
    } catch (err) {
      alert(err.response?.data?.msg || "Error saving item");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      try {
        await api.delete(`/items/${id}`);
        fetchItems();
      } catch (err) {
        alert("Error deleting item");
      }
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      ItemName: item.ItemName,
      Specification: item.Specification || "",
      UnitMeasure: item.UnitMeasure || "",
      Quantity: item.Quantity,
      UnitPrice: item.UnitPrice,
      TotalQuantity: item.TotalQuantity
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingItem(null);
    setFormData({
      ItemName: "",
      Specification: "",
      UnitMeasure: "",
      Quantity: 0,
      UnitPrice: 0,
      TotalQuantity: 0
    });
  };

  const filteredItems = items.filter(item =>
    item.ItemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.Specification?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalItems = items.length;
  const totalValue = items.reduce((sum, item) => sum + (item.Quantity * item.UnitPrice), 0);
  const lowStockCount = items.filter(item => item.Quantity < 10).length;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-black tracking-tighter">INVENTORY</h1>
        <div className="w-16 h-1 bg-black mt-2"></div>
        <p className="text-gray-500 mt-2 font-mono text-sm">MANAGE YOUR PRODUCTS</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#000]">
          <div className="flex items-center justify-between mb-2">
            <Package size={24} className="text-blue-500" />
            <span className="text-3xl font-black">{totalItems}</span>
          </div>
          <p className="text-gray-500 text-xs font-mono">TOTAL PRODUCTS</p>
        </div>
        
        <div className="border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#000]">
          <div className="flex items-center justify-between mb-2">
            <Package size={24} className="text-emerald-500" />
            <span className="text-2xl font-black">RWF {totalValue.toLocaleString()}</span>
          </div>
          <p className="text-gray-500 text-xs font-mono">TOTAL VALUE</p>
        </div>
        
        <div className="border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#000]">
          <div className="flex items-center justify-between mb-2">
            <Package size={24} className="text-amber-500" />
            <span className="text-3xl font-black">{lowStockCount}</span>
          </div>
          <p className="text-gray-500 text-xs font-mono">LOW STOCK ITEMS</p>
        </div>
      </div>

      {/* Search and Add */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="SEARCH ITEMS..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border-2 border-black p-3 pl-10 outline-none font-mono text-sm"
          />
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="bg-black text-white px-6 py-3 font-bold flex items-center gap-2 hover:bg-gray-800 transition-colors shadow-[4px_4px_0_0_#3b82f6]"
        >
          <Plus size={18} /> ADD ITEM
        </button>
      </div>

      {/* Items Table */}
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
                  <th className="p-3 text-white font-mono text-sm">ITEM NAME</th>
                  <th className="p-3 text-white font-mono text-sm">SPEC</th>
                  <th className="p-3 text-white font-mono text-sm">UNIT</th>
                  <th className="p-3 text-white font-mono text-sm">QTY</th>
                  <th className="p-3 text-white font-mono text-sm">PRICE</th>
                  <th className="p-3 text-white font-mono text-sm">VALUE</th>
                  <th className="p-3 text-white font-mono text-sm">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-gray-400 font-mono">
                      No items found
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr key={item._id} className="border-t border-gray-200 hover:bg-gray-50 transition-colors">
                      <td className="p-3 font-bold text-sm">{item.ItemName}</td>
                      <td className="p-3 text-gray-600 text-sm font-mono">{item.Specification || "-"}</td>
                      <td className="p-3 text-gray-600 text-sm">{item.UnitMeasure || "-"}</td>
                      <td className="p-3">
                        <span className={`font-mono text-sm font-bold ${item.Quantity < 10 ? 'text-red-500' : ''}`}>
                          {item.Quantity}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-sm">RWF {item.UnitPrice.toLocaleString()}</td>
                      <td className="p-3 font-mono text-sm font-bold">RWF {(item.Quantity * item.UnitPrice).toLocaleString()}</td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(item)}
                            className="p-1.5 border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white transition-colors"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(item._id)}
                            className="p-1.5 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white border-2 border-black shadow-[8px_8px_0_0_#000] w-full max-w-md">
            <div className="bg-black p-4 flex justify-between items-center">
              <h2 className="text-white font-black text-xl">
                {editingItem ? "EDIT ITEM" : "ADD ITEM"}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="text-white hover:text-gray-300"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1 font-mono">ITEM NAME *</label>
                <input
                  type="text"
                  value={formData.ItemName}
                  onChange={(e) => setFormData({ ...formData, ItemName: e.target.value })}
                  className="w-full border-2 border-gray-200 p-2 outline-none focus:border-black font-mono text-sm"
                  required
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold mb-1 font-mono">SPECIFICATION</label>
                <input
                  type="text"
                  value={formData.Specification}
                  onChange={(e) => setFormData({ ...formData, Specification: e.target.value })}
                  className="w-full border-2 border-gray-200 p-2 outline-none focus:border-black font-mono text-sm"
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold mb-1 font-mono">UNIT MEASURE</label>
                <input
                  type="text"
                  placeholder="pcs, kg, m, liters"
                  value={formData.UnitMeasure}
                  onChange={(e) => setFormData({ ...formData, UnitMeasure: e.target.value })}
                  className="w-full border-2 border-gray-200 p-2 outline-none focus:border-black font-mono text-sm"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1 font-mono">QUANTITY</label>
                  <input
                    type="number"
                    value={formData.Quantity}
                    onChange={(e) => setFormData({ ...formData, Quantity: parseInt(e.target.value) || 0 })}
                    className="w-full border-2 border-gray-200 p-2 outline-none focus:border-black font-mono text-sm"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold mb-1 font-mono">UNIT PRICE (RWF)</label>
                  <input
                    type="number"
                    value={formData.UnitPrice}
                    onChange={(e) => setFormData({ ...formData, UnitPrice: parseInt(e.target.value) || 0 })}
                    className="w-full border-2 border-gray-200 p-2 outline-none focus:border-black font-mono text-sm"
                    required
                  />
                </div>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-black text-white py-2 font-bold hover:bg-gray-800 transition-colors"
                >
                  {editingItem ? "UPDATE" : "SAVE"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="flex-1 border-2 border-gray-300 py-2 font-bold hover:bg-gray-100 transition-colors"
                >
                  CANCEL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}