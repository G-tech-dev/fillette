import { useState, useRef } from "react";
import api from "../api";
import { Search, Printer, Calendar, Download, FileText, DollarSign, ShoppingCart, TrendingUp } from "lucide-react";

export default function DailyReport() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const reportRef = useRef(null);

  const generateReport = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/reports/daily/${selectedDate}`);
      setReport(res.data);
    } catch (err) {
      console.log(err);
      alert("Error generating report");
    } finally {
      setLoading(false);
    }
  };

  const printReport = () => {
    if (!reportRef.current) return;
    
    const reportContent = reportRef.current.innerHTML;
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Daily Sales Report - ${new Date(report.reportDate).toLocaleDateString()}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Courier New', 'Arial', monospace; padding: 40px; background: white; color: black; }
            .report-container { max-width: 1200px; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px solid black; }
            .company-name { font-size: 28px; font-weight: 900; letter-spacing: -1px; }
            .company-details { color: #666; margin-top: 5px; font-family: monospace; }
            .report-title { font-size: 22px; font-weight: 900; margin-top: 20px; margin-bottom: 10px; }
            .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
            .stat-card { border: 2px solid black; padding: 20px; text-align: center; background: #f9f9f9; }
            .stat-label { font-size: 12px; font-weight: bold; margin-bottom: 10px; font-family: monospace; }
            .stat-value { font-size: 32px; font-weight: 900; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th { border: 1px solid black; padding: 10px; text-align: left; font-weight: 900; background: #f0f0f0; }
            td { border: 1px solid black; padding: 8px; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid black; text-align: center; font-size: 12px; font-family: monospace; }
            @media print { body { padding: 20px; } .stat-card { break-inside: avoid; } }
          </style>
        </head>
        <body>
          <div class="report-container">${reportContent}</div>
          <script>window.onload = () => { window.print(); window.onafterprint = () => window.close(); };<\/script>
        </body>
      </html>
    `);
    
    printWindow.document.close();
  };

  const exportToCSV = () => {
    if (!report || !report.soldItems.length) return;
    
    const headers = ['Item Name', 'Specification', 'Unit Measure', 'Unit Price (RWF)', 'Quantity Sold', 'Subtotal (RWF)'];
    const rows = report.soldItems.map(item => [
      item.ItemName,
      item.Specification || '-',
      item.UnitMeasure || '-',
      item.UnitPrice,
      item.QuantitySold,
      item.SubTotalPrice
    ]);
    
    rows.push(['', '', '', '', 'Total:', report.totalAmount]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `sales_report_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-black tracking-tighter">DAILY REPORT</h1>
        <div className="w-16 h-1 bg-black mt-2"></div>
        <p className="text-gray-500 mt-2 font-mono text-sm">GENERATE SALES REPORTS</p>
      </div>

      {/* Control Panel */}
      <div className="border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#000] mb-8">
        <div className="flex flex-col lg:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-xs font-mono font-bold mb-2 flex items-center gap-2">
              <Calendar size={14} /> SELECT DATE
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full border-2 border-gray-300 p-3 outline-none focus:border-black font-mono text-sm"
            />
          </div>
          <button
            onClick={generateReport}
            disabled={loading}
            className="bg-black text-white px-8 py-3 font-bold flex items-center gap-2 hover:bg-gray-800 transition-colors disabled:opacity-50 shadow-[4px_4px_0_0_#3b82f6]"
          >
            <Search size={18} /> {loading ? "LOADING..." : "GENERATE"}
          </button>
          {report && (
            <>
              <button
                onClick={printReport}
                className="border-2 border-black px-6 py-3 font-bold flex items-center gap-2 hover:bg-black hover:text-white transition-colors"
              >
                <Printer size={18} /> PRINT
              </button>
              <button
                onClick={exportToCSV}
                className="border-2 border-black px-6 py-3 font-bold flex items-center gap-2 hover:bg-black hover:text-white transition-colors"
              >
                <Download size={18} /> CSV
              </button>
            </>
          )}
        </div>
      </div>

      {/* Report Content */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : report && (
        <div className="border-2 border-black bg-white shadow-[4px_4px_0_0_#000] overflow-hidden">
          <div ref={reportRef}>
            {/* Report Header */}
            <div className="p-8 border-b-2 border-black text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-black rounded-full mb-4">
                <FileText className="text-white" size={32} />
              </div>
              <h2 className="text-3xl font-black tracking-tighter">DAB ENTERPRISE LTD</h2>
              <p className="text-gray-500 font-mono text-sm mt-1">Building Tools and Construction Materials</p>
              <p className="text-gray-400 font-mono text-xs">Kigali City, Rwanda</p>
              
              <div className="mt-6">
                <h3 className="text-2xl font-black">DAILY SALES REPORT</h3>
                <p className="text-gray-500 font-mono text-sm mt-2">
                  {new Date(report.reportDate).toLocaleDateString('en-GB', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8">
              <div className="border-2 border-black p-6 text-center bg-gray-50">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <ShoppingCart size={24} className="text-blue-500" />
                  <p className="text-gray-500 text-xs font-mono">TOTAL SALES</p>
                </div>
                <p className="text-4xl font-black">{report.totalSales}</p>
              </div>
              
              <div className="border-2 border-black p-6 text-center bg-gray-50">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <DollarSign size={24} className="text-emerald-500" />
                  <p className="text-gray-500 text-xs font-mono">TOTAL REVENUE</p>
                </div>
                <p className="text-4xl font-black text-emerald-600">RWF {report.totalAmount.toLocaleString()}</p>
              </div>
            </div>

            {/* Items Table */}
            <div className="p-8 pt-0">
              <h3 className="font-black mb-4 flex items-center gap-2">
                <TrendingUp size={18} /> SOLD ITEMS DETAILS
              </h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-2 border-black">
                  <thead className="bg-gray-100">
                    <tr className="border-b-2 border-black">
                      <th className="p-3 text-xs font-mono">ITEM NAME</th>
                      <th className="p-3 text-xs font-mono">SPEC</th>
                      <th className="p-3 text-xs font-mono">UNIT</th>
                      <th className="p-3 text-xs font-mono">UNIT PRICE</th>
                      <th className="p-3 text-xs font-mono">QTY</th>
                      <th className="p-3 text-xs font-mono">SUBTOTAL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.soldItems.length > 0 ? (
                      report.soldItems.map((item, idx) => (
                        <tr key={idx} className="border-t border-gray-200">
                          <td className="p-3 text-sm font-medium">{item.ItemName}</td>
                          <td className="p-3 text-gray-600 text-sm font-mono">{item.Specification || "-"}</td>
                          <td className="p-3 text-gray-600 text-sm">{item.UnitMeasure || "-"}</td>
                          <td className="p-3 font-mono text-sm">RWF {item.UnitPrice.toLocaleString()}</td>
                          <td className="p-3 font-mono text-sm font-bold">{item.QuantitySold}</td>
                          <td className="p-3 font-mono text-sm font-bold">RWF {item.SubTotalPrice.toLocaleString()}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="p-8 text-center text-gray-400 font-mono">
                          No sales recorded for this date
                        </td>
                      </tr>
                    )}
                  </tbody>
                  {report.soldItems.length > 0 && (
                    <tfoot className="bg-gray-50 border-t-2 border-black">
                      <tr>
                        <td colSpan="5" className="p-3 text-right font-black">GRAND TOTAL:</td>
                        <td className="p-3 font-black text-xl text-emerald-600">RWF {report.totalAmount.toLocaleString()}</td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>

              {/* Footer */}
              <div className="mt-6 pt-4 border-t-2 border-black text-center">
                <p className="font-mono text-xs text-gray-500">Report ID: SRMS-{new Date().getTime()}</p>
                <p className="font-mono text-xs text-gray-400 mt-2">
                  This is a computer-generated report and does not require a physical signature.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}