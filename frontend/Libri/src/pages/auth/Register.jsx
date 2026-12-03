
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  User,
  Mail,
  Lock,
  Phone,
  MapPin,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    role: "member",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (key, value) => {
    setForm((old) => ({ ...old, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const result = await register(
        form.name,
        form.email,
        form.password,
        form.role,
        form.phone,
        form.address
      );

      if (result.success) {
        navigate("/dashboard");
      } else {
        setError(result.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      {/* Branding panel */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-800 to-violet-700 p-12 text-white lg:flex">
        <div className="relative z-10 flex items-center gap-3">
          <div className="rounded-xl bg-white/15 p-3">
            <BookOpen size={25} />
          </div>
          <span className="text-2xl font-bold">Libri</span>
        </div>

        <div className="relative z-10 max-w-lg">
          <p className="mb-5 text-sm font-semibold tracking-widest text-indigo-200">
            ONLINE LIBRARY MANAGEMENT SYSTEM
          </p>

          <h1 className="text-5xl font-bold leading-tight">
            Your Library,
            <br />
            Anytime. Anywhere.
          </h1>

          <p className="mt-6 text-lg leading-8 text-indigo-100">
            Explore a diverse collection of books, manage your borrowings, and
            enjoy a seamless digital library experience.
          </p>
        </div>

        <p className="relative z-10 text-sm text-indigo-200">
          © 2026 Libri. Your reading journey starts here.
        </p>

        <div className="absolute -right-24 top-24 h-80 w-80 rounded-full border-[45px] border-white/10" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full border-[50px] border-white/10" />
      </section>

      {/* Registration form */}
      <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-indigo-600 p-3 text-white">
              <BookOpen size={24} />
            </div>
            <span className="text-2xl font-bold text-slate-900">Libri</span>
          </div>

          <div className="mb-8">
            <p className="mb-3 text-xs font-bold tracking-widest text-indigo-600">
              GET STARTED
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Create your account
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              Register to access your library.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full name */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Full name
              </label>

              <div className="flex items-center rounded-xl border border-slate-200 px-4 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10">
                <User size={19} className="text-slate-400" />
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Your full name"
                  className="w-full bg-transparent px-3 py-4 text-sm text-slate-900 outline-none"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email address
              </label>

              <div className="flex items-center rounded-xl border border-slate-200 px-4 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10">
                <Mail size={19} className="text-slate-400" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent px-3 py-4 text-sm text-slate-900 outline-none"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Phone number
              </label>

              <div className="flex items-center rounded-xl border border-slate-200 px-4 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10">
                <Phone size={19} className="text-slate-400" />
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="Your phone number"
                  className="w-full bg-transparent px-3 py-4 text-sm text-slate-900 outline-none"
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Address
              </label>

              <div className="flex items-center rounded-xl border border-slate-200 px-4 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10">
                <MapPin size={19} className="text-slate-400" />
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => update("address", e.target.value)}
                  placeholder="Your address"
                  className="w-full bg-transparent px-3 py-4 text-sm text-slate-900 outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>

              <div className="flex items-center rounded-xl border border-slate-200 px-4 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10">
                <Lock size={19} className="text-slate-400" />
                <input
                  type="password"
                  minLength={6}
                  required
                  value={form.password}
                  onChange={(e) => update("password", e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full bg-transparent px-3 py-4 text-sm text-slate-900 outline-none"
                />
              </div>
            </div>

            {/* Account type */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Account type
              </label>

              <select
                value={form.role}
                onChange={(e) => update("role", e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              >
                <option value="member">Member</option>
                <option value="librarian">Librarian (demo only)</option>
              </select>
            </div>

            {/* Error */}
            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-4 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-500">
            Already registered?{" "}
            <Link
              to="/login"
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export default Register;