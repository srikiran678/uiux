import { useEffect, useState } from 'react';
import { Clock3, LockKeyhole, ShieldCheck, UnlockKeyhole, RotateCcw, Copy, Hourglass, Sparkles } from 'lucide-react';

type Vault = { message: string; unlockAt: number; createdAt: number };
const STORAGE_KEY = 'rewind-deaddrop-vault-v1';
const MIN_SECONDS = 5;
const MAX_SECONDS = 86400;

function isVault(value: unknown): value is Vault {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<Vault>;
  return typeof candidate.message === 'string'
    && candidate.message.trim().length > 0
    && candidate.message.length <= 2000
    && Number.isFinite(candidate.createdAt)
    && Number.isFinite(candidate.unlockAt)
    && Number(candidate.createdAt) > 0
    && Number(candidate.unlockAt) > Number(candidate.createdAt)
    && Number(candidate.unlockAt) - Number(candidate.createdAt) <= MAX_SECONDS * 1000 + 1000;
}
const formatTime = (seconds: number) => {
  const safe = Math.max(0, Math.floor(seconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
};
function readVault(): Vault | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (isVault(parsed)) return parsed;
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be disabled or unavailable in private browsing contexts.
  }
  return null;
}

export default function App() {
  const [now, setNow] = useState(() => Date.now());
  const [message, setMessage] = useState('');
  const [duration, setDuration] = useState(30);
  const [customSeconds, setCustomSeconds] = useState('30');
  const [vault, setVault] = useState<Vault | null>(null);
  const [copied, setCopied] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);

  useEffect(() => {
    setVault(readVault());
    const interval = window.setInterval(() => setNow(Date.now()), 250);
    const syncStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setVault(readVault());
    };
    window.addEventListener('storage', syncStorage);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('storage', syncStorage);
    };
  }, []);

  const remaining = vault ? Math.max(0, Math.ceil((vault.unlockAt - now) / 1000)) : 0;
  const unlocked = Boolean(vault && now >= vault.unlockAt);
  const totalDuration = vault ? vault.unlockAt - vault.createdAt : 1;
  const progress = vault ? Math.min(100, Math.max(0, ((now - vault.createdAt) / totalDuration) * 100)) : 0;
  const validDuration = Number.isInteger(duration) && duration >= MIN_SECONDS && duration <= MAX_SECONDS;

  const sealMessage = () => {
    const clean = message.trim();
    if (!clean || clean.length > 2000 || !validDuration) return;
    const createdAt = Date.now();
    const next: Vault = { message: clean, createdAt, unlockAt: createdAt + duration * 1000 };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setVault(next);
      setNow(createdAt);
      setStorageWarning(false);
      setCopied(false);
    } catch {
      setStorageWarning(true);
    }
  };

  const resetVault = () => {
    try { window.localStorage.removeItem(STORAGE_KEY); } catch { setStorageWarning(true); }
    setVault(null);
    setMessage('');
    setCopied(false);
    setDuration(30);
    setCustomSeconds('30');
  };

  const selectDuration = (seconds: number) => {
    setDuration(seconds);
    setCustomSeconds(String(seconds));
  };

  const copyMessage = async () => {
    if (!vault || !unlocked) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(vault.message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return <div className="vault-app">
    <header className="vault-topbar">
      <a className="vault-brand" href="#home" aria-label="DeadDrop home"><span className="brand-symbol"><LockKeyhole size={17}/></span> DEAD<span>DROP</span></a>
      <div className="top-status" role="status" aria-live="polite"><span className={vault ? (unlocked ? 'status-dot open' : 'status-dot locked') : 'status-dot idle'}/>{vault ? (unlocked ? 'VAULT UNLOCKED' : 'VAULT SEALED') : 'PRIVATE MESSAGE VAULT'}</div>
      <div className="top-clock" aria-label={vault ? 'Time remaining' : 'No active countdown'}><Clock3 size={16}/><span>{vault ? formatTime(remaining) : 'READY'}</span></div>
    </header>
    <main id="home">
      <section className="vault-hero">
        <div className="hero-copy">
          <div className="vault-eyebrow"><Sparkles size={14}/> A NOTE TO YOUR FUTURE SELF</div>
          <h1>Some things are<br/><em>better with time.</em></h1>
          <p>Write a message. Lock it behind a countdown. Come back when the time is right.</p>
        </div>
        <div className={'hero-emblem ' + (unlocked ? 'is-open' : '')} aria-hidden="true">
          <div className="emblem-ring ring-a"/><div className="emblem-ring ring-b"/>
          <div className="emblem-core">{unlocked ? <UnlockKeyhole size={43}/> : <LockKeyhole size={43}/>}</div>
          <span>{unlocked ? 'TIME RELEASED' : 'TIME LOCKED'}</span>
        </div>
      </section>
      <section className="vault-workspace" aria-label="Timed message vault">
        {!vault ? <article className="vault-card compose-card">
          <div className="card-heading"><div><span className="micro-label">01 — CREATE YOUR DROP</span><h2>Write your message</h2></div><span className="step-pill">COMPOSE</span></div>
          <label className="compose-label" htmlFor="secret-message">YOUR MESSAGE</label>
          <textarea id="secret-message" value={message} onChange={e => setMessage(e.target.value.slice(0, 2000))} maxLength={2000} placeholder="A thought, a promise, a reminder… write it here." aria-describedby="message-hint"/>
          <div className="compose-meta" id="message-hint"><span>Revealed when the countdown ends.</span><span>{message.length}/2000</span></div>
          <div className="duration-heading"><div><span className="micro-label">02 — SET THE TIMER</span><h3>When should it unlock?</h3></div><Hourglass size={20}/></div>
          <div className="duration-options" aria-label="Quick countdown choices">
            {[10,30,60,300].map(s => <button type="button" key={s} aria-pressed={duration === s} className={duration === s ? 'duration-choice selected' : 'duration-choice'} onClick={() => selectDuration(s)}>{s < 60 ? s + ' sec' : s / 60 + ' min'}</button>)}
          </div>
          <div className="custom-duration"><label htmlFor="custom-seconds">Custom duration (5–86,400 seconds)</label><input id="custom-seconds" type="number" inputMode="numeric" min={MIN_SECONDS} max={MAX_SECONDS} step="1" value={customSeconds} onChange={e => {setCustomSeconds(e.target.value);setDuration(e.target.value === '' ? 0 : Number(e.target.value));}}/></div>
          <button type="button" className="seal-button" disabled={!message.trim() || !validDuration} onClick={sealMessage}><LockKeyhole size={18}/> Seal message <span aria-hidden="true">→</span></button>
          {storageWarning && <p className="error-note" role="alert">Browser storage is unavailable. Enable site storage and try again.</p>}
          <p className="privacy-note"><ShieldCheck size={15}/> Demo only: this browser stores the message as readable text. Do not enter sensitive information.</p>
        </article> : <article className="vault-card active-card">
          <div className="card-heading"><div><span className="micro-label">YOUR MESSAGE VAULT</span><h2>{unlocked ? 'The wait is over.' : 'Your message is sealed.'}</h2></div><span className={'step-pill ' + (unlocked ? 'pill-open' : 'pill-locked')}>{unlocked ? 'UNLOCKED' : 'LOCKED'}</span></div>
          <div className={'countdown-panel ' + (unlocked ? 'countdown-done' : '')}>
            <div className="countdown-icon">{unlocked ? <UnlockKeyhole size={24}/> : <LockKeyhole size={24}/>}</div>
            <span className="countdown-caption">{unlocked ? 'YOUR MESSAGE IS READY' : 'TIME REMAINING'}</span>
            <strong className="countdown-value" aria-live="off">{formatTime(remaining)}</strong>
            <div className="progress-track" role="progressbar" aria-label="Countdown elapsed" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><span style={{width: progress + '%'}}/></div>
            <small>{unlocked ? 'The countdown has reached zero.' : 'The countdown continues if you leave and return.'}</small>
          </div>
          {unlocked ? <div className="revealed-message"><div className="revealed-heading"><span><UnlockKeyhole size={16}/> MESSAGE REVEALED</span><button type="button" onClick={copyMessage}><Copy size={14}/>{copied ? 'Copied' : 'Copy'}</button></div><p>{vault.message}</p></div> : <div className="hidden-message"><LockKeyhole size={20}/><div><b>Contents are hidden</b><span>Your message appears here when the timer ends.</span></div><div className="blur-lines" aria-hidden="true"><i/><i/><i/></div></div>}
          <button type="button" className="reset-button" onClick={resetVault}><RotateCcw size={16}/> Create a new message</button>
          {storageWarning && <p className="error-note" role="alert">Could not update browser storage.</p>}
          <p className="privacy-note"><ShieldCheck size={15}/> Prototype only: local browser storage is not encrypted and can be inspected or edited.</p>
        </article>}
        <aside className="how-card">
          <span className="micro-label">HOW DEAD DROP WORKS</span><h2>Three steps.<br/>One reveal.</h2>
          <ol><li><span>01</span><div><b>Write it</b><p>Put your message inside the vault.</p></div></li><li><span>02</span><div><b>Lock it</b><p>Choose a countdown and seal your note.</p></div></li><li><span>03</span><div><b>Wait for it</b><p>When the timer ends, your message unlocks.</p></div></li></ol>
          <div className="how-foot"><ShieldCheck size={17}/><span>This prototype demonstrates a timed reveal, not secure encryption.</span></div>
        </aside>
      </section>
    </main>
    <footer className="vault-footer"><span>DEADDROP <i/> TIMED MESSAGE VAULT</span><span>REWIND 2K26 · PROTOTYPE</span></footer>
  </div>;
}
