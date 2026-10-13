
import { useState } from "react";
import {
  Wallet, Coins, ArrowUpRight, RefreshCw, ShieldCheck,
  Send, FileText, Search, Zap, Clock, ChevronDown,
  Copy, ExternalLink
} from "lucide-react";
import "./App.css";

const TOKEN_NAME = "LEYN Token";
const TOKEN_SYMBOL = "LEYN";

export default function App() {
  const [walletAddress, setWalletAddress] = useState("");
  const [status, setStatus] = useState("");
  const [activeTab, setActiveTab] = useState("Dashboard");

  async function connectWallet() {
    const provider = (window as any).phantom?.solana;

    if (!provider?.isPhantom) {
      setStatus("Установи Phantom Wallet, чтобы продолжить.");
      window.open("https://phantom.app/", "_blank");
      return;
    }

    try {
      const response = await provider.connect();
      setWalletAddress(response.publicKey.toString());
      setStatus("Кошелёк подключён. Сеть Devnet подключим к операциям следующим шагом.");
    } catch {
      setStatus("Подключение отменено.");
    }
  }

  async function disconnectWallet() {
    await (window as any).phantom?.solana?.disconnect();
    setWalletAddress("");
    setStatus("Кошелёк отключён.");
  }

  function copyAddress() {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress);
      setStatus("Адрес кошелька скопирован.");
    }
  }

  const navItems = [
    { name: "Dashboard", icon: Zap },
    { name: "Transfer", icon: Send },
    { name: "Metadata", icon: FileText },
    { name: "Explorer", icon: Search },
  ];

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark">L</span>
          <span className="brand-name">LEYN<span>.finance</span></span>
        </a>

        <div className="top-navigation">
          {navItems.map(({ name }) => (
            <button
              key={name}
              className={`top-nav-item ${activeTab === name ? "selected" : ""}`}
              onClick={() => setActiveTab(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="top-right">
          <div className="network-pill"><span /> Solana Devnet <ChevronDown size={14} /></div>
          {walletAddress ? (
            <button className="wallet-button connected" onClick={disconnectWallet}>
              <span className="live-dot" />
              {walletAddress.slice(0, 4)}...{walletAddress.slice(-4)}
            </button>
          ) : (
            <button className="wallet-button" onClick={connectWallet}>
              <Wallet size={16} /> Connect Wallet
            </button>
          )}
        </div>
      </header>

      <div className="page-layout">
        <aside className="sidebar">
          <div className="side-caption">THE PINK ERA</div>
          <div className="side-title">LEYN TOKEN</div>
          <p className="side-description">BORN FROM CHAOS.<br />BUILT FOR FREEDOM.</p>

          <div className="side-divider" />

          {navItems.map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => setActiveTab(name)}
              className={`side-link ${activeTab === name ? "active" : ""}`}
            >
              <Icon size={19} />
              {name}
              {activeTab === name && <span className="nav-indicator" />}
            </button>
          ))}

          <div className="side-art">
            <div className="art-symbol">キ</div>
            <div className="art-lines">ゴゴゴ<br />ゴゴゴ</div>
            <p>“Time has no<br />meaning here.”</p>
            <span>— THE BOSS</span>
          </div>

          <div className="side-bottom">KING CRIMSON <span>◆</span></div>
        </aside>

        <section className="main-content">
          <section className="hero-panel">
            <div className="hero-texture" />
            <div className="hero-content">
              <div className="hero-label"><span /> SOLANA TOKEN-2022</div>
              <h1>LEYN <span>TOKEN</span></h1>
              <div className="hero-japanese">運命を超えろ</div>
              <p>Fast. Secure. Decentralized.</p>
              <div className="hero-actions">
                <button className="primary-button" onClick={connectWallet}>
                  <Wallet size={17} /> {walletAddress ? "Wallet Connected" : "Connect Wallet"}
                </button>
                <button className="outline-button" onClick={() => setActiveTab("Metadata")}>
                  Explore Token <ArrowUpRight size={16} />
                </button>
              </div>
            </div>
            <div className="hero-emblem">
              <div className="emblem-ring"><span>L</span></div>
              <div className="emblem-caption">KING CRIMSON</div>
            </div>
            <span className="hero-decoration deco-one">ゴ</span>
            <span className="hero-decoration deco-two">ゴ</span>
          </section>

          {activeTab === "Dashboard" && (
            <>
              <div className="section-title">
                <span className="title-mark" /> YOUR DOMAIN <span className="section-muted">/ OVERVIEW</span>
              </div>

              <div className="dashboard-grid">
                <article className="panel balance-panel">
                  <div className="panel-heading">
                    <span><Coins size={18} /> Your Balance</span>
                    <span className="token-tag">◆ SPL TOKEN</span>
                  </div>

                  <div className="balance-main">
                    <div className="coin-logo">L</div>
                    <div>
                      <div className="balance-value">— <span>LEYN</span></div>
                      <div className="balance-subtitle">Connect wallet to load balance</div>
                    </div>
                  </div>

                  <div className="balance-chart">
                    <svg viewBox="0 0 600 90" preserveAspectRatio="none" aria-hidden="true">
                      <defs>
                        <linearGradient id="pinkFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ff168e" stopOpacity=".42" />
                          <stop offset="100%" stopColor="#ff168e" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path d="M0,78 L35,65 L60,71 L92,48 L120,58 L155,35 L182,52 L220,23 L253,43 L288,17 L320,38 L358,11 L390,34 L430,15 L468,30 L510,5 L545,23 L575,8 L600,15 L600,90 L0,90 Z" fill="url(#pinkFill)" />
                      <path d="M0,78 L35,65 L60,71 L92,48 L120,58 L155,35 L182,52 L220,23 L253,43 L288,17 L320,38 L358,11 L390,34 L430,15 L468,30 L510,5 L545,23 L575,8 L600,15" fill="none" stroke="#ff168e" strokeWidth="2" />
                    </svg>
                  </div>

                  <div className="balance-details">
                    <div><span>Token Name</span><strong>{TOKEN_NAME}</strong></div>
                    <div><span>Network</span><strong><i className="mini-dot" /> Solana Devnet</strong></div>
                  </div>
                </article>

                <article className="panel actions-panel">
                  <div className="panel-heading"><span><Zap size={18} /> Quick Actions</span><span className="pink-glyph">✳</span></div>

                  <button className="action-item" onClick={() => setStatus("Реальное обновление баланса подключим следующим шагом.")}>
                    <span className="action-icon"><RefreshCw size={18} /></span>
                    <span><strong>Refresh Balance</strong><small>Get latest token balance</small></span>
                    <ArrowUpRight size={17} className="action-arrow" />
                  </button>

                  <button className="action-item" onClick={() => setActiveTab("Transfer")}>
                    <span className="action-icon"><Send size={18} /></span>
                    <span><strong>Transfer LEYN</strong><small>Send tokens to another address</small></span>
                    <ArrowUpRight size={17} className="action-arrow" />
                  </button>

                  <button className="action-item" onClick={() => setActiveTab("Metadata")}>
                    <span className="action-icon"><FileText size={18} /></span>
                    <span><strong>View Metadata</strong><small>Token information</small></span>
                    <ArrowUpRight size={17} className="action-arrow" />
                  </button>

                  <div className="security-note">
                    <ShieldCheck size={19} />
                    <span><strong>Protected by Solana</strong><small>Test network · No real funds</small></span>
                  </div>
                </article>

                <article className="panel metadata-panel">
                  <div className="panel-heading">
                    <span><FileText size={18} /> Token Metadata</span>
                    <button className="small-pink-button" onClick={() => setActiveTab("Metadata")}>VIEW ALL ↗</button>
                  </div>
                  <div className="metadata-body">
                    <div className="metadata-coin">L</div>
                    <div className="metadata-list">
                      <div><span>Name</span><strong>LEYN Token</strong></div>
                      <div><span>Symbol</span><strong>LEYN</strong></div>
                      <div><span>Token Standard</span><strong>Token-2022</strong></div>
                      <div><span>Network</span><strong>Solana Devnet</strong></div>
                    </div>
                  </div>
                </article>

                <article className="panel transactions-panel">
                  <div className="panel-heading"><span><Clock size={18} /> Recent Activity</span><span className="live-label">● LIVE UI</span></div>
                  <div className="empty-activity">
                    <div className="empty-icon"><Clock size={22} /></div>
                    <strong>No activity loaded</strong>
                    <span>Connect to Devnet to view real transactions.</span>
                  </div>
                </article>
              </div>
            </>
          )}

          {activeTab === "Transfer" && (
            <section className="panel detail-panel">
              <div className="section-title"><span className="title-mark" /> TRANSFER <span className="section-muted">/ SEND LEYN</span></div>
              <div className="detail-content">
                <div className="detail-icon"><Send size={25} /></div>
                <h2>Transfer LEYN</h2>
                <p>Send tokens securely on Solana Devnet.</p>
                <div className="form-placeholder">Wallet connection and Devnet token setup are required before sending.</div>
                <button className="primary-button" onClick={() => setStatus("Следующим шагом подключим форму перевода к Token-2022.")}>Configure Transfer <ArrowUpRight size={16} /></button>
              </div>
            </section>
          )}

          {activeTab === "Metadata" && (
            <section className="panel detail-panel">
              <div className="section-title"><span className="title-mark" /> TOKEN METADATA <span className="section-muted">/ DETAILS</span></div>
              <div className="detail-content">
                <div className="detail-icon">L</div>
                <h2>LEYN Token</h2>
                <p>Token-2022 · Solana Devnet</p>
                <div className="metadata-list detail-metadata">
                  <div><span>Name</span><strong>LEYN Token</strong></div>
                  <div><span>Symbol</span><strong>LEYN</strong></div>
                  <div><span>Decimals</span><strong>9</strong></div>
                  <div><span>Metadata</span><strong>On-chain metadata planned for Devnet</strong></div>
                </div>
                <button className="outline-button" onClick={() => setStatus("Добавим точный адрес Devnet mint после его создания.")}>View on Explorer <ExternalLink size={16} /></button>
              </div>
            </section>
          )}

          {activeTab === "Explorer" && (
            <section className="panel detail-panel">
              <div className="section-title"><span className="title-mark" /> EXPLORER <span className="section-muted">/ ON-CHAIN</span></div>
              <div className="detail-content">
                <div className="detail-icon"><Search size={25} /></div>
                <h2>Solana Explorer</h2>
                <p>Explore token accounts and transactions on Devnet.</p>
                <button className="primary-button" onClick={() => window.open("https://explorer.solana.com/?cluster=devnet", "_blank")}>Open Explorer <ExternalLink size={16} /></button>
              </div>
            </section>
          )}

          {walletAddress && (
            <div className="wallet-info">
              <span className="live-dot" /> WALLET CONNECTED
              <code>{walletAddress.slice(0, 8)}...{walletAddress.slice(-8)}</code>
              <button onClick={copyAddress} aria-label="Copy wallet address"><Copy size={15} /></button>
            </div>
          )}

          {status && (
            <div className="status-message">
              <span>{status}</span>
              <button onClick={() => setStatus("")}>×</button>
            </div>
          )}

          <footer className="footer">
            <span><b>LEYN FINANCE</b> <i /> Built on Solana · Devnet Prototype</span>
            <span className="footer-motto">「運命を超えろ」 — BEYOND DESTINY</span>
          </footer>
        </section>
      </div>
    </main>
  );
}
