import Link from "next/link";
import "./loophalt.css";

const GITHUB = "https://github.com/rootsiemen/loophalt";
const MARKETPLACE = "https://github.com/marketplace/actions/loophole-security-scan";

/**
 * Standalone Loophalt chrome: /loophalt renders WITHOUT the WebStore Pro
 * site theme (see components/SiteChrome). This layout gives every
 * /loophalt route its own brand bar and footer instead.
 */
export default function LoophaltLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="lh-root">
      <div className="lh-nav">
        <div className="wrap nav-in">
          <Link className="brand" href="/loophalt">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://raw.githubusercontent.com/rootsiemen/loophalt/main/assets/logo.png"
              alt="Loophalt logo"
            />
            Loophalt <span className="ver">v1.4.0</span>
          </Link>
          <div className="nav-links">
            <Link href="/loophalt#checks">Checks</Link>
            <Link href="/loophalt#server-guard">Server Guard</Link>
            <Link href="/loophalt#usage">Usage</Link>
            <Link href="/loophalt#action">GitHub Action</Link>
            <Link href="/loophalt#faq">FAQ</Link>
            <a className="gh-btn" href={GITHUB}>
              GitHub
            </a>
          </div>
        </div>
      </div>

      {children}

      <footer className="lh-footer">
        <div className="wrap lh-footer-in">
          <div className="lh-footer-brand">
            <span className="brand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://raw.githubusercontent.com/rootsiemen/loophalt/main/assets/logo.png"
                alt="Loophalt logo"
              />
              Loophalt
            </span>
            <p>
              Free, open-source code security scanner. One Python file, zero
              dependencies — 107 checks with taint tracking, priority scores
              and a fix for every finding.
            </p>
          </div>
          <nav className="lh-footer-links" aria-label="Loophalt">
            <a href={GITHUB}>GitHub</a>
            <a href={MARKETPLACE}>GitHub Marketplace</a>
            <Link href="/loophalt/terms">Terms of Use</Link>
            <Link href="/loophalt/privacy">Privacy Policy</Link>
          </nav>
        </div>
        <div className="wrap lh-footer-base">
          <span>© 2026 Loophalt — released under the MIT License.</span>
          <span>Scans run 100% locally. No accounts, no telemetry.</span>
        </div>
      </footer>
    </div>
  );
}
