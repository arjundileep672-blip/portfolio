import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCheck,
  Image as ImageIcon,
  KeyRound,
  Lock,
  RefreshCw,
  Send,
  Server,
  ShieldCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';

type NaclModule = typeof import('tweetnacl');

interface KeyPair {
  publicKey: Uint8Array;
  secretKey: Uint8Array;
}

interface RelayFrame {
  id: string;
  ts: string;
  roomHash: string;
  sender: 'A' | 'B';
  kind: 'msg' | 'photo' | 'receipt';
  nonceB64: string;
  ciphertextB64: string;
  bytes: number;
}

interface LocalMessage {
  id: string;
  from: 'A' | 'B';
  kind: 'msg' | 'photo';
  text: string;
  attachmentMeta?: string;
  status: 'queued' | 'delivered' | 'read';
  ts: string;
  noncePreview: string;
}

function toBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Bytes(input: Uint8Array): Promise<Uint8Array> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = new Uint8Array(input).buffer;
    const digest = await crypto.subtle.digest('SHA-256', buf);
    return new Uint8Array(digest);
  }
  // Minimal deterministic fallback if crypto.subtle is unavailable
  const out = new Uint8Array(32);
  for (let i = 0; i < input.length; i += 1) {
    out[i % 32] = (out[i % 32] * 31 + input[i]) & 0xff;
  }
  return out;
}

async function deriveRoomHash(token: string): Promise<string> {
  const bytes = new TextEncoder().encode(token.trim() || 'wire-default-room');
  const hash = await sha256Bytes(bytes);
  return toHex(hash);
}

async function computeSafetyNumber(pubA: Uint8Array, pubB: Uint8Array): Promise<string> {
  const hexA = toHex(pubA);
  const hexB = toHex(pubB);
  const combined = new TextEncoder().encode(hexA < hexB ? `${hexA}:${hexB}` : `${hexB}:${hexA}`);
  // Stretch two SHA-256 rounds to produce 60 clean decimal digits (12 x 5)
  const round1 = await sha256Bytes(combined);
  const round2 = await sha256Bytes(round1);
  const digits: string[] = [];
  for (let i = 0; i < 60; i += 1) {
    const src = i < 32 ? round1[i] : round2[i - 32];
    digits.push(String(src % 10));
  }
  return digits.join('').replace(/(.{5})/g, '$1 ').trim();
}

function nowStamp(): string {
  return new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function WireSimulator() {
  const naclRef = useRef<NaclModule | null>(null);
  const [ready, setReady] = useState(false);
  const [roomToken, setRoomToken] = useState('delta-night-shift-9f4c');
  const [roomHash, setRoomHash] = useState('');
  const [keyA, setKeyA] = useState<KeyPair | null>(null);
  const [keyB, setKeyB] = useState<KeyPair | null>(null);
  const [pinnedBHex, setPinnedBHex] = useState<string>('');
  const [safetyNumber, setSafetyNumber] = useState('');
  const [verified, setVerified] = useState(false);
  const [keyChanged, setKeyChanged] = useState(false);

  const [peerBOnline, setPeerBOnline] = useState(true);
  const peerBOnlineRef = useRef(true);
  useEffect(() => {
    peerBOnlineRef.current = peerBOnline;
  }, [peerBOnline]);
  const [relayFrames, setRelayFrames] = useState<RelayFrame[]>([]);
  const [relayUptimeCount, setRelayUptimeCount] = useState(1);
  const [relayLog, setRelayLog] = useState<string>('Relay boot #1 · RAM rooms only · 0 disk writes');

  const [aliceDb, setAliceDb] = useState<LocalMessage[]>([]);
  const [bobDb, setBobDb] = useState<LocalMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sender, setSender] = useState<'A' | 'B'>('A');
  const [outbox, setOutbox] = useState<{ id: string; plain: string; kind: 'msg' | 'photo'; attachmentMeta?: string; from: 'A' | 'B' }[]>([]);
  const msgSeq = useRef(1);

  // Lazy-load tweetnacl and generate fresh X25519 keypairs
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const mod = await import('tweetnacl');
      const nacl = ('default' in mod ? (mod as { default: NaclModule }).default : mod) as NaclModule;
      if (cancelled) return;
      naclRef.current = nacl;
      const a = nacl.box.keyPair();
      const b = nacl.box.keyPair();
      setKeyA(a);
      setKeyB(b);
      setPinnedBHex(toHex(b.publicKey));
      setRoomHash(await deriveRoomHash('delta-night-shift-9f4c'));
      setSafetyNumber(await computeSafetyNumber(a.publicKey, b.publicKey));
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Recompute room hash whenever token changes
  useEffect(() => {
    let active = true;
    deriveRoomHash(roomToken).then((h) => {
      if (active) setRoomHash(h);
    });
    return () => {
      active = false;
    };
  }, [roomToken]);

  // Helper: encrypt & route a message through the stateless WebSocket relay
  const transmit = useCallback(
    (from: 'A' | 'B', plain: string, kind: 'msg' | 'photo', existingId?: string, attachmentMeta?: string) => {
      const nacl = naclRef.current;
      if (!nacl || !keyA || !keyB || !roomHash) return;

      const id = existingId ?? `wire-${msgSeq.current++}`;
      const ts = nowStamp();
      const nonce = nacl.randomBytes(nacl.box.nonceLength);
      const senderKey = from === 'A' ? keyA : keyB;
      const recipientKey = from === 'A' ? keyB : keyA;

      const payloadBytes = new TextEncoder().encode(
        kind === 'photo' ? JSON.stringify({ kind: 'photo', name: attachmentMeta, body: plain }) : plain,
      );
      const boxed = nacl.box(payloadBytes, nonce, recipientKey.publicKey, senderKey.secretKey);
      const nonceB64 = toBase64(nonce);
      const ciphertextB64 = toBase64(boxed);

      // Update sender local SQLite DB
      const bOnline = peerBOnlineRef.current;
      const localEntry: LocalMessage = {
        id,
        from,
        kind,
        text: plain,
        attachmentMeta,
        status: !bOnline && from === 'A' ? 'queued' : 'delivered',
        ts,
        noncePreview: nonceB64.slice(0, 12),
      };

      if (from === 'A') {
        setAliceDb((prev) =>
          existingId ? prev.map((m) => (m.id === id ? { ...m, status: 'delivered' } : m)) : [...prev, localEntry],
        );
      } else {
        setBobDb((prev) => [...prev, localEntry]);
      }

      if (!bOnline && from === 'A') {
        if (!existingId) {
          setOutbox((q) => {
            const next = [...q, { id, plain, kind, attachmentMeta, from }];
            setRelayLog(`Peer B offline · Ciphertext queued locally in Alice SQLite (${qCountLabel(next.length)})`);
            return next;
          });
        }
        return;
      }

      // Push opaque ciphertext frame through RAM-only relay
      const frame: RelayFrame = {
        id,
        ts,
        roomHash: roomHash.slice(0, 16),
        sender: from,
        kind,
        nonceB64,
        ciphertextB64,
        bytes: boxed.length,
      };
      setRelayFrames((prev) => [frame, ...prev].slice(0, 6));
      setRelayLog(`Routed ${boxed.length}B ciphertext to room ${roomHash.slice(0, 12)}… · 0B plaintext`);

      // Recipient opens ciphertext with X25519 + XSalsa20-Poly1305
      const opened = nacl.box.open(boxed, nonce, senderKey.publicKey, recipientKey.secretKey);
      if (!opened) return;

      const decoded = new TextDecoder().decode(opened);
      let displayBody = decoded;
      let meta = attachmentMeta;
      if (kind === 'photo') {
        try {
          const parsed = JSON.parse(decoded) as { name?: string; body?: string };
          displayBody = parsed.body ?? decoded;
          meta = parsed.name;
        } catch {
          displayBody = decoded;
        }
      }

      const recvEntry: LocalMessage = {
        id,
        from,
        kind,
        text: displayBody,
        attachmentMeta: meta,
        status: 'read',
        ts,
        noncePreview: nonceB64.slice(0, 12),
      };

      if (from === 'A') {
        setBobDb((prev) => [...prev, recvEntry]);
        // Return encrypted delivery receipt frame
        const receiptNonce = nacl.randomBytes(nacl.box.nonceLength);
        const receiptBox = nacl.box(
          new TextEncoder().encode(JSON.stringify({ receipt: 'ack', id })),
          receiptNonce,
          keyA.publicKey,
          keyB.secretKey,
        );
        setRelayFrames((prev) => [
          {
            id: `${id}-ack`,
            ts: nowStamp(),
            roomHash: roomHash.slice(0, 16),
            sender: 'B' as const,
            kind: 'receipt' as const,
            nonceB64: toBase64(receiptNonce),
            ciphertextB64: toBase64(receiptBox),
            bytes: receiptBox.length,
          },
          ...prev,
        ].slice(0, 6));
        setAliceDb((prev) => prev.map((m) => (m.id === id ? { ...m, status: 'read' } : m)));
      } else {
        setAliceDb((prev) => [...prev, recvEntry]);
        setBobDb((prev) => prev.map((m) => (m.id === id ? { ...m, status: 'read' } : m)));
      }
    },
    [keyA, keyB, roomHash],
  );

  // Flush offline SQLite outbox automatically once Peer B is online and key is verified
  useEffect(() => {
    if (!peerBOnline || keyChanged || outbox.length === 0) return;
    peerBOnlineRef.current = true;
    const pending = [...outbox];
    setOutbox([]);
    setRelayLog(`Peer B reconnected · Flushing ${pending.length} queued SQLite message(s)`);
    pending.forEach((item) => transmit(item.from, item.plain, item.kind, item.id, item.attachmentMeta));
  }, [peerBOnline, keyChanged, outbox, transmit]);

  const togglePeerB = () => {
    const nextOnline = !peerBOnline;
    peerBOnlineRef.current = nextOnline;
    setPeerBOnline(nextOnline);
    if (nextOnline) {
      if (outbox.length > 0 && keyChanged) {
        setRelayLog(`Peer B online · ${outbox.length} queued message(s) paused until safety number re-verified`);
      } else if (outbox.length === 0) {
        setRelayLog('Peer B online · WebSocket stream restored');
      }
    } else {
      setRelayLog('Peer B disconnected · Offline queue armed');
    }
  };

  // Seed one initial encrypted exchange on load so the relay isn't empty
  const seededRef = useRef(false);
  useEffect(() => {
    if (!ready || seededRef.current || !keyA || !keyB || !roomHash) return;
    seededRef.current = true;
    transmit('A', 'Handshake complete — verify the 60-digit safety number.', 'msg');
  }, [ready, keyA, keyB, roomHash, transmit]);

  const composerBlocked = (sender === 'A' && keyChanged) || (sender === 'B' && !peerBOnline);

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || composerBlocked) return;
    transmit(sender, draft.trim(), 'msg');
    setDraft('');
  };

  const handleSendPhoto = () => {
    if (composerBlocked) return;
    const tag = `capture_${String(msgSeq.current).padStart(2, '0')}.jpg (simulated 184 KB)`;
    transmit(sender, 'Encrypted photo attachment payload', 'photo', undefined, tag);
  };

  const handleRestartRelay = () => {
    setRelayFrames([]);
    setRelayUptimeCount((c) => c + 1);
    setRelayLog(`Relay restarted (boot #${relayUptimeCount + 1}) · In-memory rooms cleared · Local SQLite intact`);
  };

  const handleRotatePeerBKey = async () => {
    const nacl = naclRef.current;
    if (!nacl || !keyA) return;
    const nextB = nacl.box.keyPair();
    setKeyB(nextB);
    const nextHex = toHex(nextB.publicKey);
    const changed = nextHex !== pinnedBHex;
    setKeyChanged(changed);
    setVerified(false);
    setSafetyNumber(await computeSafetyNumber(keyA.publicKey, nextB.publicKey));
    setRelayLog('ALERT: Peer B X25519 identity key changed — sending paused until re-verified');
  };

  const handleVerifyKey = () => {
    if (!keyB) return;
    setPinnedBHex(toHex(keyB.publicKey));
    setKeyChanged(false);
    setVerified(true);
    setRelayLog('Safety number verified · Peer B X25519 key pinned in local SQLite');
  };

  return (
    <div
      data-surface="dark"
      className="border border-noir-wineLine/90 bg-noir-deep text-noir-ivory"
      aria-label="Wire live end-to-end encrypted messenger simulator"
    >
      {/* Top Status & Room Hash Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-noir-wineLine/80 bg-noir-bg/85 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Lock size={13} className="text-noir-rose" aria-hidden />
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-noir-rose">
            WIRE // LIVE TWEETNACL E2EE SIMULATOR
          </span>
          <span className="border border-noir-wineLine px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-noir-secondary">
            X25519 · XSALSA20-POLY1305 · SHA-256
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={togglePeerB}
            className="ub-btn !min-h-[36px] !px-2.5 !py-1 !text-[11px]"
            aria-pressed={!peerBOnline}
          >
            {peerBOnline ? <Wifi size={12} className="text-noir-rose" aria-hidden /> : <WifiOff size={12} aria-hidden />}
            <span>{peerBOnline ? 'Peer B Online' : `Peer B Offline (${outbox.length} queued)`}</span>
          </button>
          <button
            type="button"
            onClick={handleRestartRelay}
            className="ub-btn !min-h-[36px] !px-2.5 !py-1 !text-[11px]"
          >
            <RefreshCw size={12} aria-hidden />
            <span>Restart Relay</span>
          </button>
          <button
            type="button"
            onClick={handleRotatePeerBKey}
            className="ub-btn !min-h-[36px] !px-2.5 !py-1 !text-[11px]"
          >
            <KeyRound size={12} aria-hidden />
            <span>Rotate Key</span>
          </button>
        </div>
      </div>

      {/* Room Token -> SHA-256 Hash + 60-Digit Safety Number Strip */}
      <div className="grid gap-3 border-b border-noir-wineLine/80 bg-noir-bg/45 p-4 lg:grid-cols-12">
        <div className="space-y-1.5 lg:col-span-5">
          <label htmlFor="wire-room-token" className="ub-label block">
            Pairing Token → SHA-256 Room Hash (RAM Only)
          </label>
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
            <input
              id="wire-room-token"
              type="text"
              value={roomToken}
              onChange={(e) => setRoomToken(e.target.value)}
              className="h-9 min-w-0 flex-1 border border-noir-wineLine bg-noir-deep px-3 font-mono text-xs text-noir-ivory focus:border-noir-rose focus:outline-none"
            />
            <span className="truncate font-mono text-[11px] text-noir-rose" title={roomHash}>
              {roomHash ? `#${roomHash.slice(0, 14)}…` : 'hashing…'}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 lg:col-span-7 lg:flex-row lg:items-center lg:border-l lg:border-noir-wineLine/70 lg:pl-4">
          <div className="min-w-0 flex-1">
            <span className="ub-label block">
              60-Digit Safety Number {keyChanged ? '— MISMATCH DETECTED' : verified ? '— VERIFIED' : ''}
            </span>
            <div
              className={`mt-1 flex flex-wrap gap-x-2 gap-y-0.5 font-mono text-[11px] leading-relaxed tracking-wider sm:text-xs ${
                keyChanged ? 'text-[#FF8AA3]' : 'text-noir-ivory/90'
              }`}
            >
              {safetyNumber
                ? safetyNumber.split(' ').map((group, idx) => (
                    <span key={idx} className="inline-block whitespace-nowrap">
                      {group}
                    </span>
                  ))
                : 'Deriving X25519 fingerprint…'}
            </div>
          </div>
          <button
            type="button"
            onClick={handleVerifyKey}
            className={`shrink-0 ${
              keyChanged ? 'ub-cta-primary' : 'ub-btn'
            } inline-flex min-h-[36px] items-center justify-center gap-1.5 px-3 font-mono text-[11px] uppercase tracking-[0.14em]`}
          >
            {keyChanged ? <AlertTriangle size={12} aria-hidden /> : <ShieldCheck size={12} className="text-noir-rose" aria-hidden />}
            <span>{keyChanged ? 'Re-verify Key' : verified ? 'Verified' : 'Verify Key'}</span>
          </button>
        </div>
      </div>

      {/* Key-Change Protection Alert Banner */}
      {keyChanged && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-noir-rose/70 bg-noir-wine/85 px-4 py-2.5 font-mono text-xs text-noir-ivory"
        >
          <span className="inline-flex items-center gap-2">
            <AlertTriangle size={14} className="shrink-0 text-noir-rose" aria-hidden />
            <span>
              Key-change protection triggered: Peer B’s X25519 public key changed. Outbound messages from Peer A are paused until you re-verify the 60-digit safety number.
            </span>
          </span>
        </div>
      )}

      {/* Main 3-Column TUI Split: Peer A | Stateless Relay | Peer B */}
      <div className="grid gap-px bg-noir-wineLine/80 lg:grid-cols-12">
        {/* Peer A (Alice) Local SQLite + Textual TUI */}
        <div className="flex flex-col bg-noir-deep lg:col-span-4">
          <div className="flex items-center justify-between border-b border-noir-wineLine/70 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em]">
            <span className="text-noir-rose">Peer A · Alice (SQLite)</span>
            <span className="text-noir-secondary">{aliceDb.length} rows</span>
          </div>
          <div className="max-h-56 min-h-[124px] space-y-2 overflow-y-auto p-3 font-mono text-xs lg:h-56" data-lenis-prevent>
            {aliceDb.map((m) => (
              <div
                key={`a-${m.id}`}
                className={`border px-2.5 py-1.5 ${
                  m.from === 'A'
                    ? 'ml-4 border-noir-rose/45 bg-noir-elevated/35 text-noir-ivory'
                    : 'mr-4 border-noir-wineLine bg-noir-bg/80 text-noir-ivory/85'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] uppercase text-noir-secondary">
                  <span>{m.from === 'A' ? 'You' : 'Peer B'} · {m.ts}</span>
                  {m.from === 'A' && (
                    <span className="inline-flex items-center gap-1 text-noir-rose">
                      {m.status === 'read' ? <CheckCheck size={11} /> : m.status === 'delivered' ? <Check size={11} /> : null}
                      {m.status}
                    </span>
                  )}
                </div>
                {m.kind === 'photo' && (
                  <div className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-noir-rose">
                    <ImageIcon size={11} aria-hidden />
                    <span>{m.attachmentMeta}</span>
                  </div>
                )}
                <p className="mt-0.5 leading-snug">{m.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Center Zero-Knowledge Docker WebSocket Relay (RAM Only) */}
        <div className="flex flex-col bg-noir-bg/90 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-noir-wineLine/70 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em]">
            <span className="inline-flex items-center gap-1.5 text-noir-ivory">
              <Server size={11} className="text-noir-rose" aria-hidden />
              Docker WS Relay (RAM)
            </span>
            <span className="text-noir-secondary">Boot #{relayUptimeCount}</span>
          </div>
          <div className="border-b border-noir-wineLine/60 px-3.5 py-2 font-mono text-[11px] text-noir-secondary">
            {relayLog}
          </div>
          <div className="max-h-56 min-h-[124px] space-y-2 overflow-y-auto p-3 font-mono text-[11px] lg:h-48" data-lenis-prevent>
            {relayFrames.length === 0 ? (
              <p className="py-8 text-center text-noir-secondary">
                In-memory buffer empty. Zero disk persistence.
              </p>
            ) : (
              relayFrames.map((f) => (
                <div key={f.id} className="border border-noir-wineLine/80 bg-noir-deep/90 p-2">
                  <div className="flex items-center justify-between text-noir-rose">
                    <span>
                      {f.sender} → {f.sender === 'A' ? 'B' : 'A'} · {f.kind.toUpperCase()}
                    </span>
                    <span>{f.bytes}B · {f.ts}</span>
                  </div>
                  <p className="mt-1 truncate text-noir-secondary">
                    room:{f.roomHash}… nonce:{f.nonceB64.slice(0, 14)}…
                  </p>
                  <p className="mt-0.5 break-all text-noir-ivory/80">
                    ct:{f.ciphertextB64.slice(0, 44)}…
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Peer B (Bob) Local SQLite + Textual TUI */}
        <div className="flex flex-col bg-noir-deep lg:col-span-4">
          <div className="flex items-center justify-between border-b border-noir-wineLine/70 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em]">
            <span className={peerBOnline ? 'text-noir-rose' : 'text-noir-secondary'}>
              Peer B · Bob ({peerBOnline ? 'Online' : 'Offline'})
            </span>
            <span className="text-noir-secondary">{bobDb.length} rows</span>
          </div>
          <div className="max-h-56 min-h-[124px] space-y-2 overflow-y-auto p-3 font-mono text-xs lg:h-56" data-lenis-prevent>
            {bobDb.map((m) => (
              <div
                key={`b-${m.id}`}
                className={`border px-2.5 py-1.5 ${
                  m.from === 'B'
                    ? 'ml-4 border-noir-rose/45 bg-noir-elevated/35 text-noir-ivory'
                    : 'mr-4 border-noir-wineLine bg-noir-bg/80 text-noir-ivory/85'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] uppercase text-noir-secondary">
                  <span>{m.from === 'B' ? 'You' : 'Peer A'} · {m.ts}</span>
                  <span className="text-noir-rose">decrypted</span>
                </div>
                {m.kind === 'photo' && (
                  <div className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-noir-rose">
                    <ImageIcon size={11} aria-hidden />
                    <span>{m.attachmentMeta}</span>
                  </div>
                )}
                <p className="mt-0.5 leading-snug">{m.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Composer Bar */}
      <form
        onSubmit={handleSend}
        className="flex flex-col gap-2 border-t border-noir-wineLine/80 bg-noir-bg/85 p-3 sm:flex-row sm:items-center sm:px-4"
      >
        <div className="flex shrink-0 gap-1" role="group" aria-label="Select sending peer">
          <button
            type="button"
            onClick={() => setSender('A')}
            aria-pressed={sender === 'A'}
            className="ub-btn !min-h-[38px] !px-2.5 !py-1 !text-[11px]"
          >
            As Alice
          </button>
          <button
            type="button"
            onClick={() => setSender('B')}
            aria-pressed={sender === 'B'}
            className="ub-btn !min-h-[38px] !px-2.5 !py-1 !text-[11px]"
          >
            As Bob
          </button>
        </div>

        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={!ready || composerBlocked}
          placeholder={
            sender === 'A' && keyChanged
              ? 'Blocked: re-verify Peer B safety number above…'
              : sender === 'B' && !peerBOnline
              ? 'Peer B is offline — reconnect Peer B or switch to Alice to queue…'
              : `Encrypt & send as ${sender === 'A' ? 'Alice' : 'Bob'} (XSalsa20-Poly1305)…`
          }
          aria-label="Encrypted message input"
          className="h-10 min-w-0 flex-1 border border-noir-wineLine bg-noir-deep px-3 font-mono text-xs text-noir-ivory placeholder:text-noir-secondary/80 focus:border-noir-rose focus:outline-none disabled:opacity-50"
        />

        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={handleSendPhoto}
            disabled={!ready || composerBlocked}
            className="ub-btn h-10 !px-3"
            aria-label="Send encrypted photo attachment"
          >
            <ImageIcon size={13} aria-hidden />
            <span>Photo</span>
          </button>
          <button
            type="submit"
            disabled={!ready || !draft.trim() || composerBlocked}
            className="ub-cta-primary inline-flex h-10 items-center justify-center gap-1.5 px-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] disabled:opacity-45"
          >
            <Send size={13} aria-hidden />
            <span>Send</span>
          </button>
        </div>
      </form>
    </div>
  );
}

function qCountLabel(n: number): string {
  return `${n} pending`;
}
