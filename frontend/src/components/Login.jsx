import { useState } from "react";
import api from "../api";
import { User, Lock, ShoppingCart, ArrowRight, Eye, EyeOff } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ UserName: "", Password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", {
        UserName: form.UserName,
        Password: form.Password
      });
      localStorage.setItem("user", JSON.stringify(response.data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.msg || "Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="w-full max-w-md">
        {/* Bold Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-black rounded-2xl mb-4 shadow-[8px_8px_0_0_#3b82f6]">
            <ShoppingCart className="text-white" size={32} />
          </div>
          <h1 className="text-5xl font-black tracking-tighter">SRMS</h1>
          <p className="text-gray-500 mt-2 font-mono text-sm">SALES RECORDS MANAGEMENT</p>
          <div className="w-12 h-1 bg-blue-500 mx-auto mt-4"></div>
        </div>

        {/* Form Card - Clean White */}
        <div className="bg-white border-2 border-black shadow-[8px_8px_0_0_#000] p-8">
          <h2 className="text-2xl font-bold mb-2">Login</h2>
          <p className="text-gray-500 text-sm mb-6">Enter your credentials to continue</p>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 mb-6">
              <p className="text-red-600 text-sm font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-bold mb-2">USERNAME</label>
              <div className="flex items-center border-2 border-gray-200 focus-within:border-black transition-colors">
                <User size={18} className="ml-3 text-gray-400" />
                <input
                  type="text"
                  className="w-full p-3 outline-none bg-transparent font-mono"
                  value={form.UserName}
                  onChange={(e) => setForm({ ...form, UserName: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold mb-2">PASSWORD</label>
              <div className="flex items-center border-2 border-gray-200 focus-within:border-black transition-colors">
                <Lock size={18} className="ml-3 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  className="w-full p-3 outline-none bg-transparent font-mono"
                  value={form.Password}
                  onChange={(e) => setForm({ ...form, Password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="mr-3 text-gray-400"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-3 font-bold hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? "LOGGING IN..." : "LOGIN"}
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="text-center text-gray-500 mt-6 text-sm">
            No account?{" "}
            <Link className="text-black font-bold underline" to="/register">
              Register
            </Link>
          </p>

          <div className="mt-6 pt-6 border-t-2 border-gray-100">
            <p className="text-gray-400 text-xs text-center font-mono">
              DEMO: admin / admin123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}