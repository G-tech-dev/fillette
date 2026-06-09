import { useState } from "react";
import api from "../api";
import { User, Lock, ShoppingCart, ArrowRight, Eye, EyeOff, Check, X } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ UserName: "", Password: "", ConfirmPassword: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (form.UserName.length < 3) {
      setError("Username must be at least 3 characters");
      setLoading(false);
      return;
    }
    if (form.Password.length < 4) {
      setError("Password must be at least 4 characters");
      setLoading(false);
      return;
    }
    if (form.Password !== form.ConfirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      await api.post("/auth/register", {
        UserName: form.UserName,
        Password: form.Password
      });
      alert("Account created! Please login.");
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.msg || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-black rounded-2xl mb-4 shadow-[8px_8px_0_0_#10b981]">
            <ShoppingCart className="text-white" size={32} />
          </div>
          <h1 className="text-5xl font-black tracking-tighter">SRMS</h1>
          <p className="text-gray-500 mt-2 font-mono text-sm">CREATE ACCOUNT</p>
          <div className="w-12 h-1 bg-emerald-500 mx-auto mt-4"></div>
        </div>

        <div className="bg-white border-2 border-black shadow-[8px_8px_0_0_#000] p-8">
          <h2 className="text-2xl font-bold mb-2">Register</h2>
          <p className="text-gray-500 text-sm mb-6">Join the SRMS system</p>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 mb-6">
              <p className="text-red-600 text-sm font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-bold mb-2">USERNAME *</label>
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
              <p className="text-xs text-gray-400 mt-1">Minimum 3 characters</p>
            </div>

            <div>
              <label className="block text-sm font-bold mb-2">PASSWORD *</label>
              <div className="flex items-center border-2 border-gray-200 focus-within:border-black transition-colors">
                <Lock size={18} className="ml-3 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  className="w-full p-3 outline-none bg-transparent font-mono"
                  value={form.Password}
                  onChange={(e) => setForm({ ...form, Password: e.target.value })}
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="mr-3 text-gray-400">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div className="flex gap-1 mt-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className={`h-1 flex-1 rounded-full ${form.Password.length >= i ? 'bg-emerald-500' : 'bg-gray-200'}`} />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold mb-2">CONFIRM PASSWORD *</label>
              <div className="flex items-center border-2 border-gray-200 focus-within:border-black transition-colors">
                <Lock size={18} className="ml-3 text-gray-400" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  className="w-full p-3 outline-none bg-transparent font-mono"
                  value={form.ConfirmPassword}
                  onChange={(e) => setForm({ ...form, ConfirmPassword: e.target.value })}
                  required
                />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="mr-3 text-gray-400">
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {form.ConfirmPassword && (
                <p className={`text-xs mt-1 flex items-center gap-1 ${form.Password === form.ConfirmPassword ? 'text-emerald-600' : 'text-red-500'}`}>
                  {form.Password === form.ConfirmPassword ? <Check size={12} /> : <X size={12} />}
                  {form.Password === form.ConfirmPassword ? "Passwords match" : "Passwords do not match"}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-3 font-bold hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? "CREATING..." : "REGISTER"}
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="text-center text-gray-500 mt-6 text-sm">
            Already have an account?{" "}
            <Link className="text-black font-bold underline" to="/">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}