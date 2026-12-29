import { useEffect, useMemo, useState } from 'react';
import { Clock3, LockKeyhole, ShieldCheck, UnlockKeyhole, RotateCcw, Copy, Check, Hourglass, Sparkles } from 'lucide-react';

type Vault = { message: string; unlockAt: number; createdAt: number };
const STORAGE_KEY = 'rewind-deaddrop-vault-v1';
const formatTime = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
};

export default function App() {
  const [now, setNow] = useState(Date.now());
  const [message, setMessage] = useState('');
  const [duration, setDuration] = useState(30);
  const [customSeconds, setCustomSeconds] = useState('30');
  const [vault, setVault] = useState<Vault | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Vault;
        if (parsed && typeof parsed.message === 'string' && Number.isFinite(parsed.unlockAt)) setVault(parsed);
      }
    } catch { localStorage.removeItem(STORAGE_KEY); }
    const interval = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(interval);
  }, []);

  const remaining = vault ? Math.max(0, Math.ceil((vault.unlockAt - now) / 1000)) : 0;
  const unlocked = Boolean(vault && remaining === 0);
  const progress = vault ? Math.min(100, Math.max(0, ((now - vault.createdAt) / (vault.unlockAt - vault.createdAt)) * 100)) : 0;

  const sealMessage = () => {
    const clean = message.trim();
    if (!clean || duration < 5 || duration > 86400) return;
    const next = { message: clean, createdAt: Date.now(), unlockAt: Date.now() + duration * 1000 };
    setVault(next);
    setRevealed(false);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const resetVault = () => {
    localStorage.removeItem(STORAGE_KEY);
    setVault(null);
    setMessage('');
    setRevealed(false);
    setDuration(30);
    setCustomSeconds('30');
  };

  const selectDuration = (seconds: number) => {
    setDuration(seconds);
    setCustomSeconds(String(seconds));
  };

  const copyMessage = async () => {
    if (!vault || !unlocked) return;
    try { await navigator.clipboard.writeText(vault.message); setCopied(true); window.setTimeout(() => setCopied(false), 1600); } catch { setCopied(false); }
  };

  return <div className="vault-app">
    <header className="vault-topbar">
      <a className="vault-brand" href="#home"><span className="brand-symbol"><LockKeyhole size={17}/></span> DEAD<span>DROP</span></a>
      <div className="top-status"><span className={vault ? (unlocked ? 'status-dot open' : 'status-dot locked') : 'status-dot idle'}/>{vault ? (unlocked ? 'VAULT UNLOCKED' : 'VAULT SEALED') : 'PRIVATE MESSAGE VAULT'}</div>
      <div className="top-clock"><Clock3 size={16}/><span>{vault ? formatTime(remaining) : 'READY'}</span></div>
    </header>

    <main id="home">
      <section className="vault-hero">
        <div className="hero-copy">
          <div className="vault-eyebrow"><Sparkles size={14}/> A NOTE TO YOUR FUTURE SELF</div>
          <h1>Some things are<br/><em>better with time.</em></h1>
          <p>Write a message. Lock it behind a countdown. Come back when the time is right.</p>
        </div>
        <div className={'hero-emblem ' + (unlocked ? 'is-open' : '')}>
          <div className="emblem-ring ring-a"/><div className="emblem-ring ring-b"/>
          <div className="emblem-core">{unlocked ? <UnlockKeyhole size={43}/> : <LockKeyhole size={43}/>}</div>
          <span>{unlocked ? 'TIME RELEASED' : 'TIME LOCKED'}</span>
        </div>
      </section>

      <section className="vault-workspace">
        {!vault ? <article className="vault-card compose-card">
          <div className="card-heading"><div><span className="micro-label">01 — CREATE YOUR DROP</span><h2>Write your message</h2></div><span className="step-pill">COMPOSE</span></div>
          <label className="compose-label" htmlFor="secret-message">YOUR MESSAGE</label>
          <textarea id="secret-message" value={message} onChange={e => setMessage(e.target.value)} maxLength={2000} placeholder="A thought, a promise, a reminder… write it here."/>
          <div className="compose-meta"><span>Only revealed after the countdown ends.</span><span>{message.length}/2000</span></div>
          <div className="duration-heading"><div><span className="micro-label">02 — SET THE TIMER</span><h3>When should it unlock?</h3></div><Hourglass size={20}/></div>
          <div className="duration-options">
            {[10,30,60,300].map((s) => <button key={s} className={duration === s ? 'duration-choice selected' : 'duration-choice'} onClick={() => selectDuration(s)}>{s < 60 ? s + ' sec' : s / 60 + ' min'}</button>)}
          </div>
          <div className="custom-duration"><label htmlFor="custom-seconds">Custom duration (seconds)</label><input id="custom-seconds" type="number" min="5" max="86400" value={customSeconds} onChange={e => {setCustomSeconds(e.target.value);setDuration(Number(e.target.value));}}/></div>
          <button className="seal-button" disabled={!message.trim() || duration < 5 || duration > 86400 || !Number.isFinite(duration)} onClick={sealMessage}><LockKeyhole size={18}/> Seal message <span>→</span></button>
          <p className="privacy-note"><ShieldCheck size={15}/> This demo stores the message in this browser. Do not use it for sensitive information.</p>
        </article> : <article className="vault-card active-card">
          <div className="card-heading"><div><span className="micro-label">YOUR MESSAGE VAULT</span><h2>{unlocked ? 'The wait is over.' : 'Your message is sealed.'}</h2></div><span className={'step-pill ' + (unlocked ? 'pill-open' : 'pill-locked')}>{unlocked ? 'UNLOCKED' : 'LOCKED'}</span></div>
          <div className={'countdown-panel ' + (unlocked ? 'countdown-done' : '')}>
            <div className="countdown-icon">{unlocked ? <UnlockKeyhole size={24}/> : <LockKeyhole size={24}/>}</div>
            <span className="countdown-caption">{unlocked ? 'YOUR MESSAGE IS READY' : 'TIME REMAINING'}</span>
            <strong className="countdown-value">{unlocked ? '00:00:00' : formatTime(remaining)}</strong>
            <div className="progress-track"><span style={{width: progress + '%'}}/></div>
            <small>{unlocked ? 'The countdown has reached zero.' : 'Keep this page open or return later. The timer continues.'}</small>
          </div>
          {unlocked ? <div className="revealed-message"><div className="revealed-heading"><span><UnlockKeyhole size={16}/> MESSAGE REVEALED</span><button onClick={copyMessage}><Copy size={14}/>{copied ? 'Copied' : 'Copy'}</button></div><p>{vault.message}</p></div> : <div className="hidden-message"><LockKeyhole size={20}/><div><b>Contents are hidden</b><span>Your message will appear here when the timer ends.</span></div><div className="blur-lines"><i/><i/><i/></div></div>}
          <button className="reset-button" onClick={resetVault}><RotateCcw size={16}/> Create a new message</button>
          <p className="privacy-note"><ShieldCheck size={15}/> Prototype only: browser storage is not encrypted and can be inspected.</p>
        </article>}
        <aside className="how-card">
          <span className="micro-label">HOW DEAD DROP WORKS</span><h2>Three steps.<br/>One reveal.</h2>
          <ol><li><span>01</span><div><b>Write it</b><p>Put your message inside the vault.</p></div></li><li><span>02</span><div><b>Lock it</b><p>Choose a countdown and seal your note.</p></div></li><li><span>03</span><div><b>Wait for it</b><p>When the timer ends, your message unlocks.</p></div></li></ol>
          <div className="how-foot"><ShieldCheck size={17}/><span>Designed around one simple rule: no early reveal.</span></div>
        </aside>
      </section>
    </main>
    <footer className="vault-footer"><span>DEADDROP <i/> TIMED MESSAGE VAULT</span><span>REWIND 2K26 · PROTOTYPE</span></footer>
  </div>;
}
