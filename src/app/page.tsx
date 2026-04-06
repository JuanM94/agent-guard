import { auth0 } from "@/lib/auth0";
import Link from "next/link";

export default async function Home() {
  const session = await auth0.getSession();

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-8">
      <div className="max-w-2xl text-center space-y-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Secured by Auth0 Token Vault
          </div>
          <h1 className="text-5xl font-bold tracking-tight">
            Agent<span className="text-emerald-400">Guard</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-lg mx-auto">
            Your AI-powered developer assistant with secure, scoped access to GitHub and Google — powered by Auth0 Token Vault.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
          <FeatureCard
            icon="🔐"
            title="Secure by Design"
            description="Tokens never touch your app. Auth0 Token Vault handles all credential storage and exchange."
          />
          <FeatureCard
            icon="👁️"
            title="Full Transparency"
            description="See exactly what your agent can access. Approve, revoke, or scope down permissions anytime."
          />
          <FeatureCard
            icon="⚡"
            title="Step-Up Auth"
            description="Destructive actions require re-authentication. Merge a PR? Prove it's really you."
          />
        </div>

        <div className="flex gap-4 justify-center pt-4">
          {session ? (
            <Link
              href="/dashboard"
              className="px-6 py-3 rounded-lg bg-emerald-500 text-white font-semibold hover:bg-emerald-400 transition-colors"
            >
              Go to Dashboard →
            </Link>
          ) : (
            <a
              href="/auth/login"
              className="px-6 py-3 rounded-lg bg-emerald-500 text-white font-semibold hover:bg-emerald-400 transition-colors"
            >
              Sign In with Auth0 →
            </a>
          )}
          <a
            href="https://github.com/JuanM94/agent-guard"
            target="_blank"
            className="px-6 py-3 rounded-lg border border-gray-700 text-gray-300 font-semibold hover:border-gray-500 transition-colors"
          >
            View Source ↗
          </a>
        </div>
      </div>
    </main>
  );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="p-4 rounded-xl border border-gray-800 bg-gray-900/50 space-y-2">
      <div className="text-2xl">{icon}</div>
      <h3 className="font-semibold text-white">{title}</h3>
      <p className="text-sm text-gray-400">{description}</p>
    </div>
  );
}
