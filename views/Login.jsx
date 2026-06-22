import { useState } from "react";
import { ShieldCheck, ChevronRight, UserPlus, LogIn, Eye, EyeOff } from "lucide-react";
import { Storage } from "../storage";

const Login = ({ onLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  const validatePassword = (pass) => {
    const minLength = 8;
    const hasUpper = /[A-Z]/.test(pass);
    const hasLower = /[a-z]/.test(pass);
    const hasNumber = /[0-9]/.test(pass);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pass);
    return pass.length >= minLength && hasUpper && hasLower && hasNumber && hasSpecial;
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError("");
    
    if (name === "sanjeev1311" && password === "Kalaivani@1311") {
      onLogin(name, "ADMIN");
      return;
    }

    const id = name.trim().toLowerCase() + "_teacher";
    const teacher = await Storage.getTeacher(id);
    
    if (!teacher) {
      setError("Teacher not found. Please sign up.");
      return;
    }
    
    if (teacher.password !== password) {
      setError("Incorrect password.");
      return;
    }
    
    onLogin(teacher.name, "TEACHER");
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!validatePassword(password)) {
      setError("Password must be at least 8 characters long and include an uppercase letter, lowercase letter, number, and special character.");
      return;
    }

    const id = name.trim().toLowerCase() + "_teacher";
    const existing = await Storage.getTeacher(id);
    if (existing) {
      setError("A teacher with this name already exists. Please sign in.");
      return;
    }

    try {
      await Storage.createTeacher({ id, name: name.trim(), password });
      onLogin(name.trim(), "TEACHER");
    } catch (err) {
      console.error(err);
      setError("An error occurred during sign up.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-slate-200 border border-slate-100 overflow-hidden">
        <div className="p-8">
          <div className="flex justify-center mb-6">
            <div className="bg-indigo-600 p-4 rounded-2xl shadow-lg shadow-indigo-100">
              <ShieldCheck className="text-white h-10 w-10" />
            </div>
          </div>
          
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-2">Teacher Portal</h2>
          <p className="text-center text-slate-500 mb-8">Securely access your examination dashboard</p>

          <div className="flex mb-6 bg-slate-100 p-1 rounded-xl">
            <button 
              className={`flex-1 py-2 font-bold text-sm rounded-lg transition-colors ${!isSignUp ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              onClick={() => { setIsSignUp(false); setError(""); }}
            >
              <LogIn className="w-4 h-4 inline mr-1" /> Sign In
            </button>
            <button 
              className={`flex-1 py-2 font-bold text-sm rounded-lg transition-colors ${isSignUp ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              onClick={() => { setIsSignUp(true); setError(""); }}
            >
              <UserPlus className="w-4 h-4 inline mr-1" /> Sign Up
            </button>
          </div>

          <form onSubmit={isSignUp ? handleSignUp : handleSignIn} className="space-y-4">
            {error && <p className="text-red-500 text-xs font-bold p-3 bg-red-50 rounded-lg">{error}</p>}
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Username (Name)</label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                placeholder={name === "sanjeev1311" ? "" : "Enter full name"}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {isSignUp && (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <input
                    required
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center group shadow-lg shadow-slate-200 mt-2"
            >
              {isSignUp ? "Create Account" : "Sign In"}
              <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>
      </div>
      
      <p className="mt-8 text-slate-400 text-sm">
        Developed by <span className="text-slate-600 font-medium">Sanjeev</span>
      </p>
    </div>
  );
};

export default Login;
