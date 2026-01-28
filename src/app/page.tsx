"use client";

import Link from "next/link";
import { useProgress } from "@/lib/hooks/useProgress";
import { RADICALS } from "@/data/radicals";

function StatCard({
  label,
  value,
  total,
  href,
}: {
  label: string;
  value: number;
  total: number;
  href: string;
}) {
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <Link
      href={href}
      className="block p-4 bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors"
    >
      <div className="text-sm text-slate-400 mb-1">{label}</div>
      <div className="text-3xl font-bold mb-2">
        {value}
        <span className="text-lg text-slate-500">/{total}</span>
      </div>
      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </Link>
  );
}

function QuickAction({
  title,
  description,
  href,
  icon,
  color,
}: {
  title: string;
  description: string;
  href: string;
  icon: string;
  color: string;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-4 p-4 rounded-xl transition-transform hover:scale-105 ${color}`}
    >
      <span className="text-4xl">{icon}</span>
      <div>
        <div className="font-semibold">{title}</div>
        <div className="text-sm opacity-80">{description}</div>
      </div>
    </Link>
  );
}

export default function Home() {
  const { learnedCharacters, learnedRadicals, loading } = useProgress();

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Learn Cangjie
          </h1>
          <p className="text-slate-400">
            Master Traditional Chinese typing for pinyin users
          </p>
        </header>

        {/* Stats */}
        <section className="grid grid-cols-2 gap-4 mb-8">
          <StatCard
            label="Radicals Learned"
            value={loading ? 0 : learnedRadicals}
            total={RADICALS.length}
            href="/learn/radicals"
          />
          <StatCard
            label="Characters Learned"
            value={loading ? 0 : learnedCharacters}
            total={1000}
            href="/learn/characters"
          />
        </section>

        {/* Quick Actions */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid gap-3">
            <QuickAction
              title="Learn Radicals"
              description="Master the 24 Cangjie building blocks"
              href="/learn/radicals"
              icon="🔤"
              color="bg-gradient-to-r from-blue-600 to-blue-700"
            />
            <QuickAction
              title="Explore Characters"
              description="Browse characters by pinyin"
              href="/learn/characters"
              icon="📚"
              color="bg-gradient-to-r from-green-600 to-green-700"
            />
            <QuickAction
              title="Practice Typing"
              description="Test your Cangjie skills"
              href="/practice"
              icon="⌨️"
              color="bg-gradient-to-r from-purple-600 to-purple-700"
            />
            <QuickAction
              title="Pinyin Lookup"
              description="Find Cangjie codes by sound"
              href="/lookup"
              icon="🔍"
              color="bg-gradient-to-r from-red-600 to-red-700"
            />
          </div>
        </section>

        {/* How It Works */}
        <section className="bg-slate-800 rounded-xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">How Cangjie Works</h2>
          <div className="space-y-4 text-slate-300">
            <p>
              Cangjie is a shape-based input method where each key represents a
              basic component (radical). Characters are built by combining these
              radicals left-to-right or top-to-bottom.
            </p>
            <div className="flex items-center justify-center gap-2 py-4">
              <div className="flex flex-col items-center p-3 bg-blue-600 rounded-lg">
                <span className="text-2xl">日</span>
                <span className="text-xs">A</span>
              </div>
              <span className="text-2xl">+</span>
              <div className="flex flex-col items-center p-3 bg-blue-600 rounded-lg">
                <span className="text-2xl">月</span>
                <span className="text-xs">B</span>
              </div>
              <span className="text-2xl">=</span>
              <div className="flex flex-col items-center p-3 bg-slate-700 rounded-lg">
                <span className="text-3xl">明</span>
                <span className="text-xs">AB</span>
              </div>
            </div>
            <p className="text-sm text-slate-400">
              Sun (日) + Moon (月) = Bright (明)
            </p>
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center text-sm text-slate-500">
          <Link href="/about" className="hover:text-slate-300 transition-colors">
            About & Attribution
          </Link>
        </footer>
      </div>
    </div>
  );
}
