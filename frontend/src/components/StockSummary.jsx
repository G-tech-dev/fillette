import { useEffect, useState } from "react";
import api from "../api";
import { Search, Package, DollarSign, AlertTriangle, TrendingUp, BarChart3 } from "lucide-react";

export default function StockSummary() {
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("itemName");
  const [sortOrder, setSortOrder] = useState("asc");

  const fetchSummary = async () => {
    try {
      const res = await api.get("/stock/summary");
      setSummary(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const getStockStatus = (quantity) => {
    if (quantity === 0) return { label: "OUT OF STOCK", color: "bg-red-100 text-red-700 border-red-300" };
    if (quantity < 10) return { label: "LOW STOCK", color: "bg-yellow-100 text-yellow-700 border-yellow-300" };
    if (quantity < 50) return { label: "MODERATE", color: "bg-blue-100 text-blue-700 border-blue-300" };
    return { label: "ADEQUATE", color: "bg-green-100 text-green-700 border-green-300" };
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return null;
    return sortOrder === "asc" ? "↑" : "↓";
  };

  const filteredSummary = summary
    .filter(item => item.ItemName.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      let aVal, bVal;
      switch(sortBy) {
        case "itemName":
          aVal = a.ItemName;
          bVal = b.ItemName;
          break;
        case "quantity":
          aVal = a.CurrentQuantity;
          bVal = b.CurrentQuantity;
          break;
        case "value":
          aVal = a.ValueInStock;
          bVal = b.ValueInStock;
          break;
        case "unitPrice":
          aVal = a.UnitPrice;
          bVal = b.UnitPrice;
          break;
        default:
          aVal = a.ItemName;
          bVal = b.ItemName;
      }
      if (sortOrder === "asc") return aVal > bVal ? 1 : -1;
      return aVal < bVal ? 1 : -1;
    });

  const totalValue = summary.reduce((sum, item) => sum + item.ValueInStock, 0);
  const totalItems = summary.reduce((sum, item) => sum + item.CurrentQuantity, 0);
  const totalProducts = summary.length;
  const lowStockCount = summary.filter(item => item.CurrentQuantity < 10 && item.CurrentQuantity > 0).length;
  const outOfStockCount = summary.filter(item => item.CurrentQuantity === 0).length;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-black tracking-tighter">STOCK SUMMARY</h1>
        <div className="w-16 h-1 bg-black mt-2"></div>
        <p className="text-gray-500 mt-2 font-mono text-sm">CURRENT INVENTORY STATUS</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#000]">
          <div className="flex items-center justify-between mb-2">
            <Package size={24} className="text-blue-500" />
            <span className="text-3xl font-black">{totalProducts}</span>
          </div>
          <p className="text-gray-500 text-xs font-mono">TOTAL PRODUCTS</p>
        </div>
        
        <div className="border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#000]">
          <div className="flex items-center justify-between mb-2">
            <Package size={24} className="text-emerald-500" />
            <span className="text-3xl font-black">{totalItems.toLocaleString()}</span>
          </div>
          <p className="text-gray-500 text-xs font-mono">TOTAL QUANTITY</p>
        </div>
        
        <div className="border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#000]">
          <div className="flex items-center justify-between mb-2">
            <DollarSign size={24} className="text-purple-500" />
            <span className="text-2xl font-black">RWF {totalValue.toLocaleString()}</span>
          </div>
          <p className="text-gray-500 text-xs font-mono">TOTAL VALUE</p>
        </div>
        
        <div className="border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#000]">
          <div className="flex items-center justify-between mb-2">
            <AlertTriangle size={24} className="text-amber-500" />
            <span className="text-3xl font-black">{lowStockCount + outOfStockCount}</span>
          </div>
          <p className="text-gray-500 text-xs font-mono">LOW/OUT OF STOCK</p>
        </div>
      </div>

  

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="SEARCH BY ITEM NAME..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border-2 border-black p-3 pl-10 outline-none font-mono text-sm"
          />
        </div>
      </div>

      {/* Stock Table */}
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
                  <th className="p-3 text-white font-mono text-sm cursor-pointer hover:bg-gray-800" onClick={() => handleSort("itemName")}>
                    ITEM NAME {getSortIcon("itemName")}
                  </th>
                  <th className="p-3 text-white font-mono text-sm">SPECIFICATION</th>
                  <th className="p-3 text-white font-mono text-sm">UNIT</th>
                  <th className="p-3 text-white font-mono text-sm cursor-pointer hover:bg-gray-800" onClick={() => handleSort("unitPrice")}>
                    UNIT PRICE {getSortIcon("unitPrice")}
                  </th>
                  <th className="p-3 text-white font-mono text-sm cursor-pointer hover:bg-gray-800" onClick={() => handleSort("quantity")}>
                    QUANTITY {getSortIcon("quantity")}
                  </th>
                  <th className="p-3 text-white font-mono text-sm cursor-pointer hover:bg-gray-800" onClick={() => handleSort("value")}>
                    VALUE {getSortIcon("value")}
                  </th>
                  <th className="p-3 text-white font-mono text-sm">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filteredSummary.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-gray-400 font-mono">
                      No items found
                    </td>
                  </tr>
                ) : (
                  filteredSummary.map((item, idx) => {
                    const status = getStockStatus(item.CurrentQuantity);
                    return (
                      <tr key={idx} className="border-t border-gray-200 hover:bg-gray-50 transition-colors">
                        <td className="p-3 font-bold text-sm">{item.ItemName}</td>
                        <td className="p-3 text-gray-600 text-sm font-mono">{item.Specification || "-"}</td>
                        <td className="p-3 text-gray-600 text-sm">{item.UnitMeasure || "-"}</td>
                        <td className="p-3 font-mono text-sm">RWF {item.UnitPrice.toLocaleString()}</td>
                        <td className="p-3">
                          <span className={`font-mono text-sm font-bold ${item.CurrentQuantity < 10 ? 'text-red-500' : ''}`}>
                            {item.CurrentQuantity}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-sm font-bold">RWF {item.ValueInStock.toLocaleString()}</td>
                        <td className="p-3">
                          <span className={`text-xs font-bold px-2 py-1 border ${status.color}`}>
                            {status.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}