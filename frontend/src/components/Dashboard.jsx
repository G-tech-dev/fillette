import { useEffect, useState } from "react";
import api from "../api";
import { Package, ShoppingCart, TrendingUp, DollarSign, AlertTriangle } from "lucide-react";

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [sales, setSales] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [itemsRes, salesRes, summaryRes] = await Promise.all([
        api.get("/items"),
        api.get("/sales"),
        api.get("/stock/summary"),
      ]);
      setItems(itemsRes.data);
      setSales(salesRes.data);
      setSummary(summaryRes.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalItems = items.length;
  const totalStockValue = items.reduce((sum, item) => sum + (item.Quantity * item.UnitPrice), 0);
  const totalSales = sales.length;
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.TotalPrice, 0);
  const lowStockItems = summary.filter(item => item.CurrentQuantity < 10);

  const stats = [
    { label: "TOTAL PRODUCTS", value: totalItems, icon: Package, color: "bg-blue-500" },
    { label: "TOTAL SALES", value: totalSales, icon: ShoppingCart, color: "bg-emerald-500" },
    { label: "TOTAL REVENUE", value: `RWF ${totalRevenue.toLocaleString()}`, icon: DollarSign, color: "bg-amber-500" },
    { label: "STOCK VALUE", value: `RWF ${totalStockValue.toLocaleString()}`, icon: TrendingUp, color: "bg-purple-500" },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-black tracking-tighter">DASHBOARD</h1>
        <div className="w-16 h-1 bg-black mt-2"></div>
        <p className="text-gray-500 mt-2 font-mono text-sm">SRMS OVERVIEW</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div key={i} className="border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#000]">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center`}>
                      <Icon className="text-white" size={20} />
                    </div>
                  </div>
                  <p className="text-gray-500 text-xs font-mono mb-1">{stat.label}</p>
                  <p className="text-2xl font-black tracking-tighter">{stat.value}</p>
                </div>
              );
            })}
          </div>

          {/* Low Stock Alert */}
          {lowStockItems.length > 0 && (
            <div className="border-2 border-red-500 bg-red-50 p-6 mb-8 shadow-[4px_4px_0_0_#ef4444]">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="text-red-500" size={24} />
                <h2 className="text-xl font-black">LOW STOCK ALERT</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b-2 border-red-200">
                      <th className="p-2 text-sm">ITEM</th>
                      <th className="p-2 text-sm">SPEC</th>
                      <th className="p-2 text-sm">STOCK</th>
                      <th className="p-2 text-sm">STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockItems.map((item, idx) => (
                      <tr key={idx} className="border-b border-red-100">
                        <td className="p-2 font-mono text-sm">{item.ItemName}</td>
                        <td className="p-2 text-gray-500 text-sm">{item.Specification || "-"}</td>
                        <td className="p-2 font-bold text-sm">{item.CurrentQuantity}</td>
                        <td className="p-2">
                          <span className={`text-xs font-bold px-2 py-1 ${item.CurrentQuantity === 0 ? 'bg-red-500 text-white' : 'bg-yellow-500 text-white'}`}>
                            {item.CurrentQuantity === 0 ? "OUT OF STOCK" : "LOW STOCK"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Recent Sales */}
          <div className="border-2 border-black bg-white shadow-[4px_4px_0_0_#000] overflow-hidden">
            <div className="bg-black text-white p-4">
              <h2 className="font-black">RECENT SALES</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3 text-sm">DATE</th>
                    <th className="p-3 text-sm">CUSTOMER</th>
                    <th className="p-3 text-sm">TOTAL</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.slice(0, 5).map((sale) => (
                    <tr key={sale._id} className="border-t border-gray-100">
                      <td className="p-3 font-mono text-sm">{new Date(sale.SaleDate).toLocaleDateString()}</td>
                      <td className="p-3 font-medium text-sm">{sale.CustomerName}</td>
                      <td className="p-3 font-bold text-sm">RWF {sale.TotalPrice.toLocaleString()}</td>
                    </tr>
                  ))}
                  {sales.length === 0 && (
                    <tr>
                      <td colSpan="3" className="p-8 text-center text-gray-400">No sales recorded</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}