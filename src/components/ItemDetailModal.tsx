import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  FinderChatResponse,
  FoundItem,
  OwnershipVerificationResponse,
  PickupDesk,
} from '../types/lostAndFound.ts';
import { ItemThumbnail } from './ItemThumbnail.tsx';

interface ItemDetailModalProps {
  item: FoundItem | null;
  initialStep?: 'decision' | 'verify';
  desks: PickupDesk[];
  onClose: () => void;
  onNotMine: (itemId: string) => void;
  onItemUpdated: (updated: FoundItem) => void;
}

const SCOPED_CHAT_PROMPTS = [
  'Where exactly was the item found?',
  'Which pickup desk is holding it now?',
  'Can you confirm any visible wear or attachments?',
];

export function ItemDetailModal({
  item,
  initialStep = 'decision',
  desks,
  onClose,
  onNotMine,
  onItemUpdated,
}: ItemDetailModalProps) {
  const [step, setStep] = useState<'decision' | 'verify'>(initialStep);
  const [claimantName, setClaimantName] = useState('');
  const [claimantEmail, setClaimantEmail] = useState('');
  const [verificationAnswer, setVerificationAnswer] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyFeedback, setVerifyFeedback] = useState<{
    verified: boolean;
    message: string;
  } | null>(null);

  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStep(initialStep);
    setVerifyFeedback(null);
    setError(null);
    setChatError(null);
    setChatInput('');
  }, [item?.id, initialStep]);

  if (!item) return null;

  const matchingDesk = desks.find((d) => d.name === item.dropoffDesk);
  const maxUserMessages = item.maxUserMessages ?? 3;
  const userMessagesSent = (item.chatMessages ?? []).filter(
    (m) => m.sender === 'owner'
  ).length;
  const remainingMessages = Math.max(0, maxUserMessages - userMessagesSent);
  const isChatDisabled = Boolean(item.chatClosed) || remainingMessages === 0;

  async function handleVerifySubmit(e: FormEvent) {
    e.preventDefault();
    if (!item) return;
    setError(null);
    setVerifyFeedback(null);
    setVerifying(true);

    try {
      const response = await fetch(`/api/items/${item.id}/verify-ownership`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claimantName,
          claimantEmail,
          verificationAnswer,
        }),
      });
      const data = (await response.json()) as OwnershipVerificationResponse & {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(data.error || 'Could not verify ownership.');
      }

      if (!data.verified) {
        setVerifyFeedback({
          verified: false,
          message: data.reason,
        });
        return;
      }

      if (data.item) {
        onItemUpdated(data.item);
        setVerifyFeedback({
          verified: true,
          message: data.reason,
        });
        setClaimantName('');
        setClaimantEmail('');
        setVerificationAnswer('');
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to verify ownership.'
      );
    } finally {
      setVerifying(false);
    }
  }

  async function sendScopedChatMessage(messageText: string) {
    if (!item || !messageText.trim() || isChatDisabled) return;
    setChatError(null);
    setSendingChat(true);

    try {
      const response = await fetch(`/api/items/${item.id}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: messageText.trim() }),
      });
      const data = (await response.json()) as FinderChatResponse & {
        error?: string;
      };
      if (!response.ok || !data.item) {
        throw new Error(data.error || 'Could not send message.');
      }
      onItemUpdated(data.item);
      setChatInput('');
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : 'Unable to send chat message.'
      );
    } finally {
      setSendingChat(false);
    }
  }

  function handleChatSubmit(e: FormEvent) {
    e.preventDefault();
    void sendScopedChatMessage(chatInput);
  }

  async function handleCloseChat() {
    if (!item || item.chatClosed) return;
    setChatError(null);
    setSendingChat(true);
    try {
      const response = await fetch(`/api/items/${item.id}/close-chat`, {
        method: 'POST',
      });
      const data = (await response.json()) as {
        item?: FoundItem;
        error?: string;
      };
      if (!response.ok || !data.item) {
        throw new Error(data.error || 'Could not close chat.');
      }
      onItemUpdated(data.item);
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : 'Unable to close chat.'
      );
    } finally {
      setSendingChat(false);
    }
  }

  async function handleResetClaim() {
    if (!item) return;
    setError(null);
    setVerifying(true);
    try {
      const response = await fetch(`/api/items/${item.id}/reset-claim`, {
        method: 'POST',
      });
      const data = (await response.json()) as {
        item?: FoundItem;
        error?: string;
      };
      if (!response.ok || !data.item) {
        throw new Error(data.error || 'Could not reset item status.');
      }
      onItemUpdated(data.item);
      setStep('decision');
      setVerifyFeedback(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset status.');
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-teal-200/80 bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-mono font-medium text-slate-800 tabular-nums">
              {item.id}
            </span>
            <span aria-hidden="true">·</span>
            <span>{item.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Found {item.dateFound}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close item details"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-teal-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-12">
          {/* Left Column: Photo & Desk Info */}
          <div className="space-y-4 md:col-span-5">
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <ItemThumbnail item={item} className="aspect-[4/3] w-full" />
            </div>

            <div className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex items-center gap-2 font-medium text-slate-900">
                <MapPin className="h-4 w-4 shrink-0 text-teal-700" />
                <span>Pickup Location</span>
              </div>
              <div className="text-slate-800">{item.dropoffDesk}</div>
              {matchingDesk ? (
                <div className="space-y-1 text-xs text-slate-600">
                  <div>
                    {matchingDesk.building} · {matchingDesk.room}
                  </div>
                  <div>{matchingDesk.hours}</div>
                  <div className="font-mono tabular-nums">{matchingDesk.phone}</div>
                </div>
              ) : null}
              <div className="border-t border-slate-200 pt-2 text-xs text-slate-500">
                Turned in by {item.finderName}
              </div>
            </div>
          </div>

          {/* Right Column: Decision -> Truth Verification -> Scoped Finder Chat */}
          <div className="space-y-5 md:col-span-7">
            <div>
              <div className="mb-1.5 flex items-center gap-2 text-xs font-medium">
                {item.status === 'Available' ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Available for Claim
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-amber-700">
                    <Clock className="h-3.5 w-3.5" />
                    {item.status}
                  </span>
                )}
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-600">Found at {item.locationFound}</span>
              </div>

              <h2
                id="item-detail-title"
                className="text-xl font-semibold tracking-tight text-slate-900"
              >
                {item.title}
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-slate-700">
              {item.description}
            </p>

            <dl className="grid grid-cols-2 gap-4 border-y border-slate-200 py-3.5 text-xs">
              <div>
                <dt className="text-slate-500">Color &amp; Finish</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{item.color}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Distinguishing Marks</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {item.brandOrMarks}
                </dd>
              </div>
            </dl>

            {item.status === 'Available' ? (
              step === 'decision' ? (
                <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-semibold text-slate-900">
                    Is this your lost item?
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Select &ldquo;Yes, it&apos;s mine&rdquo; to complete a quick
                    truth check and unlock a scoped location/description chat with
                    the finder, or choose &ldquo;No, it&apos;s not mine&rdquo; to
                    view other options.
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onNotMine(item.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
                    >
                      <X className="h-3.5 w-3.5" />
                      No, it&apos;s not mine
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep('verify')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Yes, it&apos;s mine
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleVerifySubmit} className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <ShieldCheck className="h-4 w-4 text-teal-700" />
                      <span>Truth Verification Check</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNotMine(item.id)}
                      className="text-xs font-medium text-slate-500 underline underline-offset-2 hover:text-slate-800"
                    >
                      No, it&apos;s not mine — see other options
                    </button>
                  </div>

                  <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-3 text-xs leading-relaxed text-slate-800">
                    <span className="font-semibold text-teal-900">
                      Verification question:{' '}
                    </span>
                    {item.verificationQuestion}
                  </div>

                  {error ? (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                    >
                      {error}
                    </div>
                  ) : null}

                  {verifyFeedback && !verifyFeedback.verified ? (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900"
                    >
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                      <div>
                        <span className="font-semibold">
                          Could not confirm ownership:{' '}
                        </span>
                        {verifyFeedback.message}
                      </div>
                    </div>
                  ) : null}

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-slate-700">
                        Full Name *
                      </span>
                      <input
                        type="text"
                        required
                        value={claimantName}
                        onChange={(e) => setClaimantName(e.target.value)}
                        placeholder="Alex Rivera"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                      />
                    </label>
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-slate-700">
                        Campus Email *
                      </span>
                      <input
                        type="email"
                        required
                        value={claimantEmail}
                        onChange={(e) => setClaimantEmail(e.target.value)}
                        placeholder="arivera@northgate.edu"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block text-xs">
                    <span className="mb-1 block font-medium text-slate-700">
                      Your Verification Answer *
                    </span>
                    <textarea
                      required
                      rows={2}
                      value={verificationAnswer}
                      onChange={(e) => setVerificationAnswer(e.target.value)}
                      placeholder="Enter the exact detail requested above to prove ownership..."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                    />
                  </label>

                  <div className="flex items-center justify-end gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setStep('decision')}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={verifying}
                      className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-teal-800 disabled:opacity-60 whitespace-nowrap shrink-0"
                    >
                      {verifying ? 'Verifying...' : 'Verify & Unlock Finder Chat'}
                    </button>
                  </div>
                </form>
              )
            ) : (
              <div className="space-y-4">
                {/* Verified Hold Banner */}
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-950">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      Ownership Verified · Claim Hold Active
                    </span>
                    <button
                      type="button"
                      onClick={handleResetClaim}
                      disabled={verifying}
                      className="inline-flex items-center gap-1 font-medium text-emerald-900 underline underline-offset-2 hover:text-emerald-700 disabled:opacity-60"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset demo claim
                    </button>
                  </div>
                  <p className="mt-1 text-emerald-900">
                    {item.claimInfo?.claimantName
                      ? `Held for ${item.claimInfo.claimantName} (${item.claimInfo.submittedAt}). `
                      : ''}
                    Bring campus photo ID to {item.dropoffDesk} within 48 hours.
                  </p>
                </div>

                {/* Scoped Finder Chat (Location & Description Only — Disables After Use) */}
                <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                      {isChatDisabled ? (
                        <Lock className="h-3.5 w-3.5 text-slate-500" />
                      ) : (
                        <MessageSquare className="h-3.5 w-3.5 text-teal-700" />
                      )}
                      <span>Finder Chat · {item.finderName}</span>
                    </div>
                    <div className="font-mono text-[11px] text-slate-600 tabular-nums">
                      {isChatDisabled
                        ? 'Disabled after use'
                        : `${remainingMessages} of ${maxUserMessages} questions left`}
                    </div>
                  </div>

                  <div className="border-b border-slate-100 bg-slate-50/50 px-4 py-2 text-[11px] text-slate-600">
                    Topic rule: Restricted strictly to item location and physical
                    description. Closes automatically after use.
                  </div>

                  {/* Message Thread */}
                  <div className="max-h-56 space-y-2.5 overflow-y-auto p-4 text-xs">
                    {(item.chatMessages ?? []).map((msg) => {
                      if (msg.sender === 'system') {
                        return (
                          <div
                            key={msg.id}
                            className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600"
                          >
                            {msg.text}
                          </div>
                        );
                      }
                      const isOwner = msg.sender === 'owner';
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            isOwner ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div
                            className={`max-w-[85%] rounded-lg px-3 py-2 leading-relaxed ${
                              isOwner
                                ? 'bg-teal-700 text-white'
                                : msg.topicBlocked
                                  ? 'border border-amber-200 bg-amber-50 text-amber-900'
                                  : 'border border-slate-200 bg-slate-100 text-slate-900'
                            }`}
                          >
                            {msg.text}
                          </div>
                          <span className="mt-0.5 text-[10px] text-slate-400">
                            {isOwner ? 'You' : item.finderName} · {msg.timestamp}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {chatError ? (
                    <div
                      role="alert"
                      className="mx-4 mb-2 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-700"
                    >
                      {chatError}
                    </div>
                  ) : null}

                  {isChatDisabled ? (
                    <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-100 px-4 py-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                        <Lock className="h-3.5 w-3.5" />
                        Finder chat closed and disabled after use.
                      </span>
                      <button
                        type="button"
                        onClick={onClose}
                        className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                      >
                        Done
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5 border-t border-slate-200 p-3">
                      <div className="flex flex-wrap gap-1.5">
                        {SCOPED_CHAT_PROMPTS.map((promptText) => (
                          <button
                            key={promptText}
                            type="button"
                            disabled={sendingChat}
                            onClick={() => void sendScopedChatMessage(promptText)}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 disabled:opacity-50"
                          >
                            {promptText}
                          </button>
                        ))}
                      </div>

                      <form
                        onSubmit={handleChatSubmit}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          disabled={sendingChat}
                          placeholder="Ask only about item location or description..."
                          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none disabled:bg-slate-100"
                        />
                        <button
                          type="submit"
                          disabled={sendingChat || !chatInput.trim()}
                          aria-label="Send message"
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-teal-800 disabled:opacity-50 whitespace-nowrap shrink-0"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Send
                        </button>
                      </form>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={handleCloseChat}
                          disabled={sendingChat}
                          className="text-[11px] font-medium text-slate-500 underline underline-offset-2 hover:text-slate-800"
                        >
                          End chat &amp; disable now
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
