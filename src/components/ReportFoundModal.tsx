import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import type {
  FoundItem,
  ItemCategory,
  PickupDesk,
} from '../types/lostAndFound.ts';
import { compressImageFile } from '../utils/imageUtils.ts';

interface ReportFoundModalProps {
  isOpen: boolean;
  desks: PickupDesk[];
  onClose: () => void;
  onItemCreated: (item: FoundItem) => void;
}

const CATEGORIES: ItemCategory[] = [
  'Bags & Packs',
  'Electronics',
  'Keys & IDs',
  'Drinkware',
  'Eyewear & Apparel',
  'Books & Study',
  'Other',
];

export function ReportFoundModal({
  isOpen,
  desks,
  onClose,
  onItemCreated,
}: ReportFoundModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Bags & Packs');
  const [color, setColor] = useState('');
  const [brandOrMarks, setBrandOrMarks] = useState('');
  const [locationFound, setLocationFound] = useState('');
  const [dropoffDesk, setDropoffDesk] = useState(
    desks[0]?.name || 'Main Union Desk'
  );
  const [description, setDescription] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const compressed = await compressImageFile(file, 960, 0.84);
      setPhotoPreview(compressed.dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process image.');
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          color,
          brandOrMarks,
          locationFound,
          dropoffDesk,
          description,
          imageUrl: photoPreview,
        }),
      });
      const data = (await response.json()) as {
        item?: FoundItem;
        error?: string;
      };
      if (!response.ok || !data.item) {
        throw new Error(data.error || 'Could not log found item.');
      }

      onItemCreated(data.item);
      setTitle('');
      setColor('');
      setBrandOrMarks('');
      setLocationFound('');
      setDescription('');
      setPhotoPreview(undefined);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to log found item.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-found-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="report-found-title"
              className="text-lg font-semibold text-slate-900"
            >
              Log a Found Item
            </h2>
            <p className="text-xs text-slate-500">
              New entries are immediately searchable via Gemini semantic matching.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              {error}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs sm:col-span-2">
              <span className="mb-1 block font-medium text-slate-700">
                Item Title *
              </span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Dark Green Canvas Messenger Satchel"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </label>

            <label className="block text-xs">
              <span className="mb-1 block font-medium text-slate-700">
                Category
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs">
              <span className="mb-1 block font-medium text-slate-700">
                Color / Material
              </span>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g., Forest Green / Waxed Cotton"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </label>

            <label className="block text-xs">
              <span className="mb-1 block font-medium text-slate-700">
                Location Found *
              </span>
              <input
                type="text"
                required
                value={locationFound}
                onChange={(e) => setLocationFound(e.target.value)}
                placeholder="e.g., Arts Quad Steps"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </label>

            <label className="block text-xs">
              <span className="mb-1 block font-medium text-slate-700">
                Turned In To Desk
              </span>
              <select
                value={dropoffDesk}
                onChange={(e) => setDropoffDesk(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              >
                {desks.map((desk) => (
                  <option key={desk.name} value={desk.name}>
                    {desk.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs sm:col-span-2">
              <span className="mb-1 block font-medium text-slate-700">
                Brand, Stickers, or Markings
              </span>
              <input
                type="text"
                value={brandOrMarks}
                onChange={(e) => setBrandOrMarks(e.target.value)}
                placeholder="e.g., Brass buckles, small brass pin on flap"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </label>

            <label className="block text-xs sm:col-span-2">
              <span className="mb-1 block font-medium text-slate-700">
                Detailed Description *
              </span>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe size, pockets, wear, or non-sensitive contents..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </label>

            <div className="sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-slate-700">
                Item Photo (Optional)
              </span>
              {photoPreview ? (
                <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <img
                    src={photoPreview}
                    alt="Found item preview"
                    className="h-20 w-28 rounded-md object-cover"
                  />
                  <div className="flex-1 text-xs text-slate-600">
                    Photo ready to attach to registry record.
                  </div>
                  <button
                    type="button"
                    onClick={() => setPhotoPreview(undefined)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              ) : (
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-xs text-slate-600 transition-colors hover:border-teal-600 hover:bg-teal-50/50">
                  <ImagePlus className="h-4 w-4 text-slate-500" />
                  <span>Upload intake photo (JPEG, PNG, WebP)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {submitting ? 'Saving Record...' : 'Add to Found Registry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
