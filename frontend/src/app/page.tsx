import Link from "next/link";
import Image from "next/image";
import {
  Zap,
  TrendingUp,
  DollarSign,
  Users,
  ShieldCheck,
  ArrowRight,
  Star,
  CheckCircle2,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* ─── NAVBAR ──────────────────────────────────────── */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/logo.png" alt="Fynxx" width={100} height={36} className="h-9 w-auto object-contain" />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-5 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 transition"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="px-5 py-2.5 text-sm font-medium bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition shadow-sm"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── HERO SECTION ────────────────────────────────── */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-600 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Star size={14} className="fill-primary-500" />
            India&apos;s Growing Influencer Cashback Platform
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
            Promote Brands You Love.
            <span className="block text-primary-600 mt-2">Earn Cashback Instantly.</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            Fynxx connects influencers with top brands. Share products on your social media,
            submit proof, and earn real cashback — it&apos;s that simple.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition shadow-lg shadow-primary-600/25 text-base font-semibold"
            >
              Start Earning Now
              <ArrowRight size={18} />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-8 py-3.5 border-2 border-gray-200 text-gray-700 rounded-xl hover:border-primary-300 hover:text-primary-600 transition text-base font-semibold"
            >
              Already a member? Login
            </Link>
          </div>
        </div>
      </section>

      {/* ─── STATS BAR ───────────────────────────────────── */}
      <section className="bg-gray-50 py-12 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: "500+", label: "Influencers" },
            { value: "50+", label: "Partner Brands" },
            { value: "₹10L+", label: "Cashback Paid" },
            { value: "4.8★", label: "Average Rating" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-3xl font-extrabold text-primary-600">{stat.value}</p>
              <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── HOW IT WORKS ────────────────────────────────── */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3">
              How Fynxx Works
            </h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              Three simple steps to start earning cashback as an influencer
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                icon: Users,
                title: "Sign Up & Get Verified",
                desc: "Create your free account, link your Instagram, and get verified by our team quickly.",
              },
              {
                step: "02",
                icon: TrendingUp,
                title: "Promote Brands",
                desc: "Browse partner brands, pick the ones you love, and promote them via Stories, Posts, or Reels.",
              },
              {
                step: "03",
                icon: DollarSign,
                title: "Earn Cashback",
                desc: "Submit your social proof and invoice. Once approved, cashback is credited to your wallet.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="relative bg-white border border-gray-100 rounded-2xl p-8 hover:shadow-lg transition group"
              >
                <span className="text-5xl font-extrabold text-gray-100 group-hover:text-primary-100 absolute top-4 right-6 transition">
                  {item.step}
                </span>
                <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mb-5">
                  <item.icon size={24} className="text-primary-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURES ────────────────────────────────────── */}
      <section className="py-20 px-6 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3">
              Why Influencers Choose Fynxx
            </h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              Built for creators who want a seamless, transparent cashback experience
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Zap,
                title: "Fast Payouts",
                desc: "Approved cashback is credited instantly to your in-app wallet. Withdraw anytime via UPI.",
              },
              {
                icon: ShieldCheck,
                title: "Verified Brands Only",
                desc: "We partner with trusted brands so you can promote products you genuinely believe in.",
              },
              {
                icon: TrendingUp,
                title: "Track Everything",
                desc: "Real-time dashboard to monitor your submissions, earnings, and payout history.",
              },
              {
                icon: DollarSign,
                title: "Transparent Earnings",
                desc: "Clear cashback terms for every brand. No hidden conditions or surprises.",
              },
              {
                icon: Users,
                title: "Growing Community",
                desc: "Join a community of 500+ influencers already earning with Fynxx.",
              },
              {
                icon: CheckCircle2,
                title: "Easy Submission",
                desc: "Just upload your social post link and purchase invoice — we handle the rest.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="bg-white rounded-xl p-6 border border-gray-100 hover:shadow-md transition"
              >
                <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon size={20} className="text-primary-600" />
                </div>
                <h3 className="font-bold text-gray-900 mb-1.5">{feature.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA SECTION ─────────────────────────────────── */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center bg-gradient-to-br from-primary-600 to-primary-700 rounded-3xl p-12 md:p-16 shadow-xl">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
            Ready to Start Earning?
          </h2>
          <p className="text-primary-100 text-lg mb-8 max-w-lg mx-auto">
            Join Fynxx today and turn your social media influence into real cashback rewards.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-primary-600 rounded-xl hover:bg-primary-50 transition font-semibold shadow-lg"
            >
              Create Free Account
              <ArrowRight size={18} />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-8 py-3.5 border-2 border-white/30 text-white rounded-xl hover:bg-white/10 transition font-semibold"
            >
              Login
            </Link>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ──────────────────────────────────────── */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <Image src="/logo.png" alt="Fynxx" width={90} height={32} className="h-8 w-auto object-contain brightness-0 invert" />
            <p className="text-sm mt-1">Influencer Cashback Platform</p>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <Link href="/login" className="hover:text-white transition">
              Login
            </Link>
            <Link href="/signup" className="hover:text-white transition">
              Sign Up
            </Link>
            <a href="mailto:support@fynxx.com" className="hover:text-white transition">
              Contact
            </a>
          </div>
          <p className="text-xs text-gray-500">&copy; {new Date().getFullYear()} Fynxx. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
