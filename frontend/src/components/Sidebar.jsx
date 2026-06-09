import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  BarChart3, 
  FileText,
  LogOut,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Sidebar({ active, setActive, isCollapsed, setIsCollapsed }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const menuItems = [
    { id: "dashboard", label: "DASHBOARD", icon: LayoutDashboard },
    { id: "items", label: "ITEMS", icon: Package },
    { id: "sales", label: "SALES", icon: ShoppingCart },
    { id: "summary", label: "STOCK", icon: BarChart3 },
    { id: "reports", label: "REPORTS", icon: FileText },
  ];

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/50 z-20 lg:hidden transition-all duration-300 ${!isCollapsed ? 'opacity-100 visible' : 'opacity-0 invisible'}`} 
        onClick={() => setIsCollapsed(true)} 
      />
      
      <aside className={`
        fixed lg:relative z-30 h-screen transition-all duration-300
        bg-white border-r-2 border-black
        ${isCollapsed ? 'w-20' : 'w-72'}
      `}>
        <div className="relative p-6 border-b-2 border-black">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center">
              <ShoppingCart className="text-white" size={20} />
            </div>
            {!isCollapsed && (
              <div>
                <h1 className="text-xl font-black tracking-tighter">SRMS</h1>
                <p className="text-xs text-gray-500">MANAGEMENT SYSTEM</p>
              </div>
            )}
          </div>
          
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="absolute -right-3 top-8 bg-black rounded-full p-1 shadow-md"
          >
            {isCollapsed ? <ChevronRight size={14} className="text-white" /> : <ChevronLeft size={14} className="text-white" />}
          </button>
        </div>

        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActive(item.id)}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 transition-all font-bold text-sm
                  ${isCollapsed ? 'justify-center' : ''}
                  ${isActive 
                    ? 'bg-black text-white' 
                    : 'text-gray-600 hover:bg-gray-100'
                  }
                `}
              >
                <Icon size={20} />
                {!isCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t-2 border-black">
          <button
            onClick={handleLogout}
            className={`
              w-full flex items-center gap-3 px-4 py-3 font-bold text-sm text-red-600 hover:bg-red-50 transition-colors
              ${isCollapsed ? 'justify-center' : ''}
            `}
          >
            <LogOut size={20} />
            {!isCollapsed && <span>LOGOUT</span>}
          </button>
        </div>
      </aside>
    </>
  );
}