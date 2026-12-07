import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  LayoutGrid,
  List,
  MapPin,
  Plus,
  Search,
} from 'lucide-react';
import { CampusMascots, type MascotMood } from './components/CampusMascots.tsx';
import { ItemDetailModal } from './components/ItemDetailModal.tsx';
import { ItemThumbnail } from './components/ItemThumbnail.tsx';
import { ReportFoundModal } from './components/ReportFoundModal.tsx';
import { SmartMatchWorkspace } from './components/SmartMatchWorkspace.tsx';
import { WelcomeSplash } from './components/WelcomeSplash.tsx';
import type {
  FoundItem,
  ItemCategory,
  PickupDesk,
} from './types/lostAndFound.ts';

const CATEGORY_TABS: Array<'All' | ItemCategory> = [
  'All',
  'Bags & Packs',
  'Electronics',
  'Keys & IDs',
  'Drinkware',
  'Eyewear & Apparel',
  'Books & Study',
];

export default function App() {
  const [items, setItems] = useState<FoundItem[]>([]);
  const [desks, setDesks] = useState<PickupDesk[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<'All' | ItemCategory>(
    'All'
  );
  const [inventoryFilter, setInventoryFilter] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [selectedItem, setSelectedItem] = useState<FoundItem | null>(null);
  const [modalInitialStep, setModalInitialStep] = useState<'decision' | 'verify'>(
    'decision'
  );
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [minSplashElapsed, setMinSplashElapsed] = useState(false);
  const [splashDismissed, setSplashDismissed] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMinSplashElapsed(true);
    }, 15000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    async function loadRegistry() {
      try {
        const response = await fetch('/api/items');
        const data = (await response.json()) as {
          items?: FoundItem[];
          desks?: PickupDesk[];
          error?: string;
        };
        if (!response.ok) {
          throw new Error(data.error || 'Failed to load found items.');
        }
        setItems(data.items ?? []);
        setDesks(data.desks ?? []);
      } catch (err) {
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Unable to load campus registry.'
        );
      } finally {
        setLoading(false);
      }
    }
    void loadRegistry();
  }, []);

  const filteredItems = useMemo(() => {
    const q = inventoryFilter.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (availableOnly && item.status !== 'Available') {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.locationFound.toLowerCase().includes(q) ||
        item.color.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [items, selectedCategory, availableOnly, inventoryFilter]);

  function handleItemUpdated(updated: FoundItem) {
    setItems((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    setSelectedItem(updated);
  }

  function handleItemCreated(created: FoundItem) {
    setItems((prev) => [created, ...prev]);
  }

  function handleDismissItem(itemId: string) {
    setDismissedIds((prev) =>
      prev.includes(itemId) ? prev : [...prev, itemId]
    );
  }

  function handleUndoDismissed() {
    setDismissedIds([]);
  }

  function handleSelectYesMine(item: FoundItem) {
    setModalInitialStep('verify');
    setSelectedItem(item);
  }

  function handleInspectItem(item: FoundItem) {
    setModalInitialStep('decision');
    setSelectedItem(item);
  }

  function handleModalNotMine(itemId: string) {
    handleDismissItem(itemId);
    setSelectedItem(null);
  }

  const availableCount = items.filter((i) => i.status === 'Available').length;
  const showWelcomeSplash = !splashDismissed && (loading || !minSplashElapsed);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {showWelcomeSplash ? (
          <WelcomeSplash onSkip={() => setSplashDismissed(true)} />
        ) : null}
      </AnimatePresence>

      <div className="min-h-screen bg-slate-50 text-slate-900">
        {/* Three-Zone Top Bar */}
        <header className="sticky top-0 z-30 border-b border-teal-100 bg-white/95 backdrop-blur-xs">
          <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6">
            <a
              href="#smart-match"
              className="text-lg font-bold tracking-tight text-teal-800 whitespace-nowrap shrink-0"
            >
              Find What&apos;s Lost
            </a>

            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
            >
              <a
                href="#smart-match"
                className="transition-colors hover:text-teal-800 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
              >
                Smart Match
              </a>
              <a
                href="#found-inventory"
                className="transition-colors hover:text-teal-800 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
              >
                Found Inventory
              </a>
              <a
                href="#pickup-desks"
                className="transition-colors hover:text-teal-800 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
              >
                Pickup Desks
              </a>
              <a
                href="#claim-policy"
                className="transition-colors hover:text-teal-800 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
              >
                Claim Policy
              </a>
            </nav>

            <div className="shrink-0">
              <motion.button
                type="button"
                onClick={() => setReportModalOpen(true)}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Log Found Item
              </motion.button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] space-y-10 px-6 py-8">
          {/* Bold Teal Brand Hero Banner with Animated Cat & Fox Mascots */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-700 via-teal-800 to-teal-900 px-6 py-8 text-white shadow-sm sm:px-10 sm:py-9"
          >
            <div
              className="pointer-events-none absolute -top-20 -right-16 h-72 w-72 rounded-full bg-teal-400/20 blur-2xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-teal-300/15 blur-2xl"
              aria-hidden="true"
            />

            <div className="relative grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                <h1 className="text-balance text-4xl font-bold tracking-tight text-white sm:text-5xl">
                  Find What&apos;s Lost
                </h1>
                <p className="max-w-2xl text-base leading-relaxed text-teal-50/95 sm:text-lg">
                  Smart campus recovery powered by semantic search and photo
                  analysis. Describe what went missing in your own words, verify
                  ownership, and pick it up from the nearest campus desk.
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs font-medium text-teal-100">
                  <span className="font-mono tabular-nums">
                    {availableCount} items ready for pickup
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{desks.length} campus intake desks</span>
                  <span aria-hidden="true">·</span>
                  <span>Click our cat &amp; fox scouts to say hello</span>
                </div>
              </div>

              <div className="flex items-center justify-center rounded-2xl border border-white/15 bg-white/95 px-4 py-3 shadow-sm lg:col-span-5">
                <CampusMascots mood={mascotMood} />
              </div>
            </div>
          </motion.section>

          {loadError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {loadError}
            </div>
          ) : null}

          {/* Primary Workspace: Semantic + Vision Match */}
          <SmartMatchWorkspace
            items={items}
            dismissedIds={dismissedIds}
            onDismissItem={handleDismissItem}
            onUndoDismissed={handleUndoDismissed}
            onSelectYesMine={handleSelectYesMine}
            onInspectItem={handleInspectItem}
            onSearchStateChange={setMascotMood}
          />

          {/* Found Items Registry */}
          <section
            id="found-inventory"
            className="space-y-5 border-t border-slate-200 pt-10"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                  Found Item Registry
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Browse all items currently held at campus intake desks.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={inventoryFilter}
                    onChange={(e) => setInventoryFilter(e.target.value)}
                    placeholder="Filter by building, ID, or keyword..."
                    aria-label="Filter found inventory"
                    className="w-64 rounded-lg border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                  />
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 select-none">
                  <input
                    type="checkbox"
                    checked={availableOnly}
                    onChange={(e) => setAvailableOnly(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-teal-700 accent-teal-700 focus:ring-teal-700"
                  />
                  Available only
                </label>

                <div
                  className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1"
                  role="group"
                  aria-label="View mode"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      viewMode === 'grid'
                        ? 'bg-white text-teal-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    Grid
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      viewMode === 'table'
                        ? 'bg-white text-teal-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                    Table
                  </button>
                </div>
              </div>
            </div>

            {/* Category Segmented Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-teal-950/5 p-1">
              {CATEGORY_TABS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-teal-700 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white/70 hover:text-teal-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {[0, 1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                  >
                    <div className="aspect-[4/3] animate-pulse bg-slate-200" />
                    <div className="space-y-2 p-4">
                      <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
                      <div className="h-4 w-44 animate-pulse rounded bg-slate-200" />
                      <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <p className="text-sm font-medium text-slate-900">
                  No items match the selected filters
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Clear the keyword filter or switch back to all categories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setInventoryFilter('');
                    setAvailableOnly(false);
                  }}
                  className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50"
                >
                  Reset Filters
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredItems.map((item) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => handleInspectItem(item)}
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-colors hover:border-teal-300 hover:shadow-sm"
                  >
                    <ItemThumbnail item={item} className="aspect-[4/3] w-full" />
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                          <span className="font-mono tabular-nums">{item.id}</span>
                          <span>{item.category}</span>
                        </div>
                        <h3 className="mt-1.5 line-clamp-1 text-sm font-semibold text-slate-900 group-hover:text-teal-700">
                          {item.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                        <span className="truncate text-slate-500">
                          {item.locationFound}
                        </span>
                        {item.status === 'Available' ? (
                          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-teal-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Available
                          </span>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-amber-700">
                            <Clock className="h-3.5 w-3.5" />
                            {item.status}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-teal-50/50 text-slate-700">
                      <th className="px-4 py-3 font-medium">ID</th>
                      <th className="px-4 py-3 font-medium">Item</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Location Found</th>
                      <th className="px-4 py-3 font-medium">Pickup Desk</th>
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredItems.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => handleInspectItem(item)}
                        className="cursor-pointer transition-colors hover:bg-teal-50/30"
                      >
                        <td className="px-4 py-3 font-mono text-slate-700 tabular-nums whitespace-nowrap">
                          {item.id}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {item.title}
                        </td>
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                          {item.category}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {item.locationFound}
                        </td>
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                          {item.dropoffDesk}
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                          {item.dateFound}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {item.status === 'Available' ? (
                            <span className="inline-flex items-center gap-1 font-medium text-teal-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Available
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                              <Clock className="h-3.5 w-3.5" />
                              {item.status}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleInspectItem(item);
                            }}
                            className="font-medium text-teal-700 hover:underline"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Pickup Desks & Claim Policy */}
          <section
            id="pickup-desks"
            className="grid gap-8 border-t border-slate-200 pt-10 lg:grid-cols-12"
          >
            <div className="space-y-4 lg:col-span-8">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                  Campus Pickup Desks
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Items are held at the intake counter nearest to where they were
                  recovered.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {desks.map((desk) => (
                  <div
                    key={desk.name}
                    className="rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-teal-300"
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <MapPin className="h-4 w-4 text-teal-700" />
                      <span>{desk.name}</span>
                    </div>
                    <div className="mt-1.5 text-xs text-slate-700">
                      {desk.building} · {desk.room}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">{desk.hours}</div>
                    <div className="mt-2 font-mono text-xs text-teal-800 tabular-nums">
                      {desk.phone}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              id="claim-policy"
              className="rounded-2xl border border-teal-200/80 bg-white p-6 lg:col-span-4"
            >
              <h2 className="text-base font-semibold text-slate-900">
                Verification &amp; Hold Policy
              </h2>
              <ul className="mt-3 space-y-3 text-xs leading-relaxed text-slate-600">
                <li>
                  <span className="font-semibold text-teal-800">
                    1. Truth check:
                  </span>{' '}
                  Confirming &ldquo;Yes, it&apos;s mine&rdquo; requires verifying an
                  item-specific detail against private intake notes.
                </li>
                <li>
                  <span className="font-semibold text-teal-800">
                    2. Scoped handoff chat:
                  </span>{' '}
                  Verified owners may ask up to 3 questions limited strictly to
                  item location and physical description; the chat disables after use.
                </li>
                <li>
                  <span className="font-semibold text-teal-800">
                    3. Desk pickup:
                  </span>{' '}
                  Bring campus photo ID to the assigned pickup desk within 48 hours
                  to complete retrieval.
                </li>
              </ul>
            </div>
          </section>
        </main>

        <footer className="mt-12 border-t border-teal-100 bg-white">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-slate-500">
            <span className="font-medium text-teal-800">
              Find What&apos;s Lost · Campus Item Registry
            </span>
            <span>Questions? Contact Campus Safety at (555) 234-8911</span>
          </div>
        </footer>

        <ItemDetailModal
          item={selectedItem}
          initialStep={modalInitialStep}
          desks={desks}
          onClose={() => setSelectedItem(null)}
          onNotMine={handleModalNotMine}
          onItemUpdated={handleItemUpdated}
        />

        <ReportFoundModal
          isOpen={reportModalOpen}
          desks={desks}
          onClose={() => setReportModalOpen(false)}
          onItemCreated={handleItemCreated}
        />
      </div>
    </MotionConfig>
  );
}
