import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-4xl font-bold text-primary-600">Fynxx</h1>
      <p className="text-lg text-gray-600 text-center max-w-md">
        Influencer-brand cashback platform. Earn rewards by promoting brands you love.
      </p>
      <div className="flex gap-4">
        <Link
          href="/login"
          className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
        >
          Login
        </Link>
        <Link
          href="/signup"
          className="px-6 py-3 border border-primary-600 text-primary-600 rounded-lg hover:bg-primary-50 transition"
        >
          Sign Up
        </Link>
      </div>
    </div>
  );
}
