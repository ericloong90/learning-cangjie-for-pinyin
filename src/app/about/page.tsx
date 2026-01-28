import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <Link
            href="/"
            className="text-slate-400 hover:text-white text-sm transition-colors"
          >
            ← Back to Home
          </Link>
          <h1 className="text-2xl font-bold mt-2">About & Attribution</h1>
        </header>

        {/* About */}
        <section className="bg-slate-800 rounded-xl p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">About This App</h2>
          <p className="text-slate-300 mb-4">
            Learn Cangjie for Pinyin Users is a Progressive Web App designed to
            help Mandarin speakers who know pinyin learn the Cangjie input
            method for Traditional Chinese.
          </p>
          <p className="text-slate-300">
            Cangjie is a shape-based input method that decomposes Chinese
            characters into basic components (radicals). Each radical is mapped
            to a key on the QWERTY keyboard, allowing fast and efficient typing
            once mastered.
          </p>
        </section>

        {/* How to Use */}
        <section className="bg-slate-800 rounded-xl p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">How to Use</h2>
          <ul className="text-slate-300 space-y-3">
            <li>
              <strong className="text-white">1. Learn Radicals:</strong> Start
              by learning the 24 Cangjie radicals and their keyboard positions.
            </li>
            <li>
              <strong className="text-white">2. Explore Characters:</strong>{" "}
              Browse characters you already know by pinyin to see their Cangjie
              codes.
            </li>
            <li>
              <strong className="text-white">3. Practice:</strong> Test your
              knowledge by typing Cangjie codes for characters.
            </li>
            <li>
              <strong className="text-white">4. Lookup:</strong> When you know
              the sound but not the code, use the lookup tool.
            </li>
          </ul>
        </section>

        {/* Data Attribution */}
        <section className="bg-slate-800 rounded-xl p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Data Sources</h2>
          <div className="text-slate-300 space-y-4">
            <div>
              <h3 className="font-medium text-white">CC-CEDICT</h3>
              <p className="text-sm">
                Chinese-English dictionary providing pinyin and definitions.
              </p>
              <p className="text-sm text-slate-400">
                License:{" "}
                <a
                  href="https://creativecommons.org/licenses/by-sa/4.0/"
                  className="text-blue-400 hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  CC BY-SA 4.0
                </a>
              </p>
              <p className="text-sm text-slate-400">
                Source:{" "}
                <a
                  href="https://cc-cedict.org"
                  className="text-blue-400 hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  cc-cedict.org
                </a>
              </p>
            </div>
            <div>
              <h3 className="font-medium text-white">RIME Cangjie</h3>
              <p className="text-sm">
                Cangjie input method data providing character codes.
              </p>
              <p className="text-sm text-slate-400">
                License:{" "}
                <a
                  href="https://www.gnu.org/licenses/lgpl-3.0.en.html"
                  className="text-blue-400 hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LGPL-3.0
                </a>
              </p>
              <p className="text-sm text-slate-400">
                Source:{" "}
                <a
                  href="https://github.com/rime/rime-cangjie"
                  className="text-blue-400 hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  github.com/rime/rime-cangjie
                </a>
              </p>
            </div>
          </div>
        </section>

        {/* License */}
        <section className="bg-slate-800 rounded-xl p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">License</h2>
          <p className="text-slate-300 mb-2">
            The character database used in this application is licensed under{" "}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              className="text-blue-400 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              CC BY-SA 4.0
            </a>
            .
          </p>
          <p className="text-sm text-slate-400">
            This means you are free to share and adapt the data, as long as you
            give appropriate credit and distribute any derivative works under
            the same license.
          </p>
        </section>

        {/* Privacy */}
        <section className="bg-slate-800 rounded-xl p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Privacy</h2>
          <p className="text-slate-300">
            This app stores your learning progress locally on your device using
            IndexedDB. No data is sent to any server. All processing happens
            entirely in your browser.
          </p>
        </section>

        {/* PWA */}
        <section className="bg-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4">Install as App</h2>
          <p className="text-slate-300">
            This is a Progressive Web App (PWA) that can be installed on your
            device for offline use. Look for the install option in your
            browser&apos;s menu or address bar.
          </p>
        </section>
      </div>
    </div>
  );
}
