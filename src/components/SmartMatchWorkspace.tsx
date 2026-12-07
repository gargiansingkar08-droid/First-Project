import { useMemo, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  Camera,
  Check,
  CheckCircle2,
  Eye,
  Loader2,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  FoundItem,
  SemanticSearchResponse,
  VisionMetadata,
} from '../types/lostAndFound.ts';
import { compressImageFile } from '../utils/imageUtils.ts';
import type { MascotMood } from './CampusMascots.tsx';
import { ItemThumbnail } from './ItemThumbnail.tsx';
import { MascotChaseLoader } from './MascotChaseLoader.tsx';

interface SmartMatchWorkspaceProps {
  items: FoundItem[];
  dismissedIds: string[];
  onDismissItem: (itemId: string) => void;
  onUndoDismissed: () => void;
  onSelectYesMine: (item: FoundItem) => void;
  onInspectItem: (item: FoundItem) => void;
  onSearchStateChange?: (mood: MascotMood) => void;
}

const EXAMPLE_QUERIES = [
  {
    label: 'black backpack',
    description: 'black backpack left near the student center',
  },
  {
    label: 'AirPods with clip',
    description: 'lost my white AirPods in a dark sleeve with a metal clip',
  },
  {
    label: 'navy Hydro Flask',
    description: 'navy blue insulated water bottle with outdoor stickers',
  },
  {
    label: 'reading glasses',
    description: 'brown tortoise reading glasses in a grey fabric pouch',
  },
  {
    label: 'dorm keys & ID card',
    description: 'set of brass room keys with a white swipe card and leather tag',
  },
];

export function SmartMatchWorkspace({
  items,
  dismissedIds,
  onDismissItem,
  onUndoDismissed,
  onSelectYesMine,
  onInspectItem,
  onSearchStateChange,
}: SmartMatchWorkspaceProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [uploadedPhoto, setUploadedPhoto] = useState<{
    base64: string;
    mimeType: string;
    dataUrl: string;
    fileName: string;
  } | null>(null);
  const [visionMetadata, setVisionMetadata] = useState<VisionMetadata | null>(
    null
  );
  const [analyzingImage, setAnalyzingImage] = useState(false);
  const [searching, setSearching] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SemanticSearchResponse | null>(null);

  async function processSelectedFile(file: File) {
    setError(null);
    setAnalyzingImage(true);
    setVisionMetadata(null);
    onSearchStateChange?.('searching');

    try {
      const compressed = await compressImageFile(file, 1024, 0.85);
      setUploadedPhoto({
        ...compressed,
        fileName: file.name,
      });

      const response = await fetch('/api/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: compressed.base64,
          imageMimeType: compressed.mimeType,
        }),
      });

      const data = (await response.json()) as {
        visionMetadata?: VisionMetadata;
        error?: string;
      };
      if (!response.ok || !data.visionMetadata) {
        throw new Error(data.error || 'Could not analyze uploaded photo.');
      }
      setVisionMetadata(data.visionMetadata);
      onSearchStateChange?.('idle');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to analyze uploaded photo.'
      );
      onSearchStateChange?.('idle');
    } finally {
      setAnalyzingImage(false);
    }
  }

  function handleFileInput(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      void processSelectedFile(file);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      void processSelectedFile(file);
    }
  }

  function clearPhoto() {
    setUploadedPhoto(null);
    setVisionMetadata(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function executeSearch(searchText: string) {
    if (!searchText.trim() && !uploadedPhoto) {
      setError('Describe what you lost or upload a reference photo first.');
      return;
    }

    setError(null);
    setSearching(true);
    onSearchStateChange?.('searching');
    onUndoDismissed();

    try {
      const response = await fetch('/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: searchText,
          imageBase64: uploadedPhoto?.base64,
          imageMimeType: uploadedPhoto?.mimeType,
          visionMetadata,
        }),
      });

      const data = (await response.json()) as SemanticSearchResponse & {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(data.error || 'Semantic matching request failed.');
      }
      if (data.visionMetadata) {
        setVisionMetadata(data.visionMetadata);
      }
      setResult(data);
      onSearchStateChange?.(data.matches.length > 0 ? 'found' : 'idle');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to complete semantic search.'
      );
      onSearchStateChange?.('idle');
    } finally {
      setSearching(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void executeSearch(query);
  }

  function handlePresetClick(presetDescription: string) {
    setQuery(presetDescription);
    void executeSearch(presetDescription);
  }

  const itemById = useMemo(() => {
    return new Map(items.map((item) => [item.id, item]));
  }, [items]);

  const activeMatches = useMemo(() => {
    if (!result) return [];
    return result.matches
      .filter((m) => !dismissedIds.includes(m.itemId))
      .map((m) => ({
        ...m,
        item: itemById.get(m.itemId) ?? m.item,
      }));
  }, [result, dismissedIds, itemById]);

  const alternativeOptions = useMemo(() => {
    const matchedIds = new Set(result?.matches.map((m) => m.itemId) ?? []);
    return items.filter(
      (item) =>
        item.status === 'Available' &&
        !dismissedIds.includes(item.id) &&
        !matchedIds.has(item.id)
    );
  }, [items, result, dismissedIds]);

  const availableCount = items.filter((i) => i.status === 'Available').length;

  return (
    <section
      id="smart-match"
      className="grid gap-8 lg:grid-cols-12 lg:items-start"
    >
      {/* Left Column: Search Input + Lost Item Photo Vision Analyzer */}
      <div className="rounded-2xl border border-teal-200/80 bg-white p-6 shadow-xs lg:col-span-5">
        <div className="mb-5">
          <h2 className="text-balance text-2xl font-semibold tracking-tight text-slate-900">
            Search by meaning or photo
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Describe what you misplaced in plain language or attach a photo.
            Gemini compares concepts, synonyms, and visual traits across{' '}
            <span className="font-mono font-semibold text-teal-800 tabular-nums">
              {items.length}
            </span>{' '}
            intake records.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="lost-item-query"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Lost item description
            </label>
            <textarea
              id="lost-item-query"
              rows={3}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Try "black backpack", "AirPods in grey case", or "blue flask with trail stickers"...'
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
            />
          </div>

          {/* Quick Semantic Examples */}
          <div>
            <div className="mb-2 text-xs font-medium text-slate-500">
              Try a semantic query
            </div>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_QUERIES.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handlePresetClick(preset.description)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-900 whitespace-nowrap shrink-0"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Photo Input & Gemini Vision Metadata Extraction */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">
                Reference photo (optional — Gemini Vision)
              </span>
              {uploadedPhoto ? (
                <button
                  type="button"
                  onClick={clearPhoto}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear photo
                </button>
              ) : null}
            </div>

            {!uploadedPhoto ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition-colors ${
                  isDragging
                    ? 'border-teal-700 bg-teal-50/70'
                    : 'border-slate-300 bg-slate-50 hover:border-teal-600 hover:bg-teal-50/40'
                }`}
              >
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg border border-teal-200 bg-white text-teal-700">
                  <Camera className="h-4 w-4" />
                </div>
                <div className="text-xs font-medium text-slate-800">
                  Drop a photo of your lost item or click to upload
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  Visual details are extracted automatically and appended to your search query
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInput}
                  className="sr-only"
                />
              </div>
            ) : (
              <div className="space-y-3 rounded-xl border border-teal-200 bg-teal-50/40 p-3.5">
                <div className="flex items-start gap-3">
                  <img
                    src={uploadedPhoto.dataUrl}
                    alt="Uploaded lost item reference"
                    className="h-20 w-24 shrink-0 rounded-md border border-slate-200 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-medium text-slate-900">
                      {uploadedPhoto.fileName}
                    </div>
                    {analyzingImage ? (
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-teal-700">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Analyzing photo with Gemini Vision...</span>
                      </div>
                    ) : visionMetadata ? (
                      <div className="mt-1 space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-teal-800">
                          <Eye className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            Visual metadata appended · {visionMetadata.detectedCategory}
                          </span>
                        </div>
                        <p className="text-xs leading-snug text-slate-700">
                          {visionMetadata.visualSummary}
                        </p>
                      </div>
                    ) : (
                      <div className="mt-1 text-xs text-slate-500">
                        Ready to analyze during match search.
                      </div>
                    )}
                  </div>
                </div>

                {visionMetadata && visionMetadata.visualAttributes.length > 0 ? (
                  <div className="border-t border-teal-200/70 pt-2.5 text-[11px] text-slate-600">
                    <span className="font-medium text-slate-800">
                      Extracted attributes:{' '}
                    </span>
                    {visionMetadata.visualAttributes.join(' · ')}
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
            >
              {error}
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-slate-500">
              <span className="font-mono tabular-nums text-slate-700">
                {availableCount}
              </span>{' '}
              unclaimed items active
            </span>
            <motion.button
              type="submit"
              disabled={searching || analyzingImage}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-800 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {searching ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Matching...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Find Semantic Matches
                </>
              )}
            </motion.button>
          </div>
        </form>
      </div>

      {/* Right Column: Semantic Match Results with Yes/No Decision */}
      <div className="lg:col-span-7">
        {searching ? (
          <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-teal-200/80 bg-white p-8">
            <MascotChaseLoader
              size="md"
              label="Our scouts are checking every record..."
              sublabel="Comparing semantic meaning and visual details across the campus database"
            />
          </div>
        ) : result ? (
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl border border-teal-200/80 bg-white p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  Ranked Semantic Matches
                </h2>
                <div className="flex items-center gap-3 text-xs">
                  {dismissedIds.length > 0 ? (
                    <button
                      type="button"
                      onClick={onUndoDismissed}
                      className="font-medium text-teal-700 hover:underline"
                    >
                      Show {dismissedIds.length} dismissed
                    </button>
                  ) : null}
                  <span className="font-mono text-slate-600 tabular-nums">
                    {activeMatches.length}{' '}
                    {activeMatches.length === 1 ? 'option' : 'options'} shown
                  </span>
                </div>
              </div>

              <p className="mt-1.5 text-sm text-slate-700">
                {result.queryInterpretation}
              </p>

              {result.visionMetadata ? (
                <div className="mt-3 border-t border-slate-200 pt-3 text-xs text-slate-600">
                  <span className="font-medium text-slate-900">
                    Enriched search query:{' '}
                  </span>
                  <span>{result.enrichedQuery}</span>
                </div>
              ) : null}
            </motion.div>

            {activeMatches.length > 0 ? (
              <div className="space-y-3">
                {activeMatches.map((match, idx) => (
                  <motion.article
                    key={match.itemId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.22,
                      delay: Math.min(idx * 0.05, 0.25),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-teal-300 sm:flex-row"
                  >
                    <div className="w-full shrink-0 overflow-hidden rounded-lg border border-slate-200 sm:w-44">
                      <ItemThumbnail
                        item={match.item}
                        className="aspect-[4/3] w-full"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex flex-wrap items-center gap-1.5 text-slate-500">
                            <span className="font-mono font-medium text-slate-800 tabular-nums">
                              Option #{idx + 1} · {match.item.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{match.item.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{match.item.locationFound}</span>
                          </div>

                          <div
                            className={`font-mono font-semibold tabular-nums ${
                              match.similarityScore >= 75
                                ? 'text-teal-700'
                                : match.similarityScore >= 50
                                  ? 'text-slate-800'
                                  : 'text-slate-600'
                            }`}
                          >
                            {match.similarityScore}% match · {match.matchStrength}
                          </div>
                        </div>

                        <h3 className="mt-1.5 text-base font-semibold text-slate-900">
                          {match.item.title}
                        </h3>

                        <p className="mt-1 text-sm leading-relaxed text-slate-600">
                          {match.reasoning}
                        </p>

                        <div className="mt-2 text-xs text-slate-500">
                          {match.matchedAttributes.join(' · ')}
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                        <span className="text-xs font-medium text-slate-700">
                          {match.item.status === 'Claim Pending'
                            ? 'Claim verified · Finder chat open'
                            : 'Is this your item?'}
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          {match.item.status === 'Claim Pending' ? (
                            <button
                              type="button"
                              onClick={() => onInspectItem(match.item)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
                            >
                              Open Finder Chat &amp; Pickup
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => onDismissItem(match.item.id)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                              >
                                <X className="h-3.5 w-3.5" />
                                No, it&apos;s not mine
                              </button>
                              <button
                                type="button"
                                onClick={() => onSelectYesMine(match.item)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Yes, it&apos;s mine
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            ) : (
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      {dismissedIds.length > 0
                        ? 'None of those matched — here are other available items'
                        : 'No strong matches found — browse other available options'}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Review remaining unclaimed items below or refine your description.
                    </p>
                  </div>
                  {dismissedIds.length > 0 ? (
                    <button
                      type="button"
                      onClick={onUndoDismissed}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      Restore Dismissed Matches
                    </button>
                  ) : null}
                </div>

                {alternativeOptions.length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {alternativeOptions.slice(0, 4).map((alt) => (
                      <div
                        key={alt.id}
                        className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                      >
                        <div>
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span className="font-mono tabular-nums">{alt.id}</span>
                            <span>{alt.category}</span>
                          </div>
                          <div className="mt-1 text-sm font-semibold text-slate-900">
                            {alt.title}
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                            {alt.description}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => onDismissItem(alt.id)}
                            className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                          >
                            Not mine
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectYesMine(alt)}
                            className="rounded-md bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 whitespace-nowrap shrink-0"
                          >
                            Yes, it&apos;s mine
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-600">
                    All remaining items have been reviewed. Try searching with different keywords or upload a photo.
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  How Semantic &amp; Vision Matching Works
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Built to handle mismatched phrasing between finders and owners
                </p>
              </div>
              <span className="font-mono text-xs text-teal-700 tabular-nums">
                {items.length} indexed items
              </span>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <div>
                <div className="text-xs font-semibold text-teal-800">
                  01. Confirm or Skip Matches
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Choose &ldquo;Yes, it&apos;s mine&rdquo; to verify ownership or
                  &ldquo;No, it&apos;s not mine&rdquo; to view other campus options.
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-teal-800">
                  02. Ownership Truth Check
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Confirming ownership requires answering an item-specific
                  verification question checked against private intake notes.
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-teal-800">
                  03. Scoped Finder Chat
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Verified owners unlock a focused chat limited strictly to item
                  location and description that disables after use.
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-5">
              <div className="mb-3 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">
                  Recent Intake Snapshots
                </span>
                <span className="text-slate-500">Click any item to inspect</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {items.slice(0, 3).map((item) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => onInspectItem(item)}
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.16 }}
                    className="group overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-left transition-colors hover:border-teal-300 hover:bg-white"
                  >
                    <ItemThumbnail item={item} className="aspect-[4/3] w-full" />
                    <div className="p-2.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-mono tabular-nums">{item.id}</span>
                        <span className="inline-flex items-center gap-1 text-teal-700">
                          <CheckCircle2 className="h-3 w-3" />
                          {item.status}
                        </span>
                      </div>
                      <div className="mt-1 truncate text-xs font-medium text-slate-900">
                        {item.title}
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
