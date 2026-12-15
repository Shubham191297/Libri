import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Mail, Lock, ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const result = await login(email, password);
      console.log("logging you in!!")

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

      {/* Login form */}
      <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-indigo-600 p-3 text-white">
              <BookOpen size={24} />
            </div>
            <span className="text-2xl font-bold text-slate-900">Libri</span>
          </div>

          <div className="mb-9">
            <p className="mb-3 text-xs font-bold tracking-widest text-indigo-600">
              WELCOME BACK
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Sign in to Libri
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              Enter your account details to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email address
              </label>

              <div className="flex items-center rounded-xl border border-slate-200 px-4 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10">
                <Mail size={19} className="text-slate-400" />

                <input
                  type="email"
                  required
                  value={email}
                  disabled={loading}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent px-3 py-4 text-sm text-slate-900 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>

              <div className="flex items-center rounded-xl border border-slate-200 px-4 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10">
                <Lock size={19} className="text-slate-400" />

                <input
                  type="password"
                  required
                  value={password}
                  disabled={loading}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-transparent px-3 py-4 text-sm text-slate-900 outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-4 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            New to Libri?{" "}
            <Link
              to="/register"
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Create account
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export default Login;
