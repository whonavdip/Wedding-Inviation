import React from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDownToLine,
  ArrowUpToLine,
  Copy,
  Layers,
  Move,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  GujaratiFont,
  KankotriBlock,
  KankotriPage,
  MotifKind,
  WeddingEvent,
} from '../../types/invitation';

interface Props {
  page: KankotriPage;
  block: KankotriBlock | null;
  events: WeddingEvent[];
  onSelectBlock: (id: string | null) => void;
  onUpdateBlock: (patch: Partial<KankotriBlock>) => void;
  onDeleteBlock: () => void;
  onDuplicateBlock: () => void;
  onBringLayer: (dir: 'front' | 'back') => void;
}

const GUJARATI_QUICK_PHRASES = [
  '॥ શ્રી ગણેશાય નમઃ ॥',
  '॥ શ્રી કુળદેવી પ્રસન્ન ॥',
  'શુભ વિવાહ કંકોત્રી',
  'સપરિવાર સ્નેહભર્યું નિમંત્રણ',
  'ટાહુકો: મામાના લગ્નમાં જરૂરથી પધારજો હોં!',
];

const COLOR_PRESETS = [
  { label: 'Dark Maroon', value: '#3B0B14' },
  { label: 'Royal Crimson', value: '#6B111F' },
  { label: 'Antique Gold', value: '#D4AF37' },
  { label: 'Bright Gold', value: '#F6E3A8' },
  { label: 'Ivory Cream', value: '#FDF8EE' },
  { label: 'Bronze Ink', value: '#92691B' },
  { label: 'Peacock Emerald', value: '#0B3B36' },
  { label: 'Midnight Sapphire', value: '#10234D' },
  { label: 'Rani Pink', value: '#7A133C' },
  { label: 'Pure White', value: '#FFFFFF' },
];

const GUJARATI_CALLIGRAPHY_STYLES: Array<{
  fontFamily: GujaratiFont;
  label: string;
  tag: string;
  recommendedWeight: KankotriBlock['style']['fontWeight'];
}> = [
  {
    fontFamily: 'Shrikhand',
    label: 'Shrikhand — Royal Cursive Brush',
    tag: 'શાહી બ્રશ કેલીગ્રાફી',
    recommendedWeight: '400',
  },
  {
    fontFamily: 'Mogra',
    label: 'Mogra — Bold Marker Calligraphy',
    tag: 'પરંપરાગત માર્કર',
    recommendedWeight: '400',
  },
  {
    fontFamily: 'Farsan',
    label: 'Farsan — Artistic Pen Script',
    tag: 'કલાત્મક હસ્તલેખન',
    recommendedWeight: '400',
  },
  {
    fontFamily: 'Kumar One',
    label: 'Kumar One — Royal Faceted Gem',
    tag: 'હીરા જડિત શાહી',
    recommendedWeight: '400',
  },
  {
    fontFamily: 'Kumar One Outline',
    label: 'Kumar One Outline — Gold Etched',
    tag: 'સોનેરી આઉટલાઈન',
    recommendedWeight: '400',
  },
  {
    fontFamily: 'Rasa',
    label: 'Rasa — Warm Classical Ink',
    tag: 'સાહિત્યિક શૈલી',
    recommendedWeight: '700',
  },
  {
    fontFamily: 'Baloo Bhai 2',
    label: 'Baloo Bhai 2 — Festive Rounded',
    tag: 'આધુનિક ગોળ શૈલી',
    recommendedWeight: '700',
  },
  {
    fontFamily: 'Hind Vadodara',
    label: 'Hind Vadodara — Royal Architectural',
    tag: 'વડોદરા શૈલી',
    recommendedWeight: '700',
  },
  {
    fontFamily: 'Noto Serif Gujarati',
    label: 'Noto Serif Gujarati — Traditional Kankotri',
    tag: 'ક્લાસિક કંકોત્રી',
    recommendedWeight: '700',
  },
  {
    fontFamily: 'Anek Gujarati',
    label: 'Anek Gujarati — Stylish Display',
    tag: 'સ્ટાઇલિશ મોડર્ન',
    recommendedWeight: '700',
  },
  {
    fontFamily: 'Noto Sans Gujarati',
    label: 'Noto Sans Gujarati — Clean Modern',
    tag: 'ક્લીન મોડર્ન',
    recommendedWeight: '600',
  },
];

export const BlockEditorPanel: React.FC<Props> = ({
  page,
  block,
  events,
  onSelectBlock,
  onUpdateBlock,
  onDeleteBlock,
  onDuplicateBlock,
  onBringLayer,
}) => {
  if (!block) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-gold-500/25 bg-maroon-900/50 p-4 text-sm text-ivory-200/90">
          <p className="font-semibold text-gold-200">Where to Place What (સ્થાન અને ગોઠવણ)</p>
          <p className="mt-1 text-xs leading-relaxed text-ivory-200/75">
            Click any block on the Kankotri page to edit its Gujarati text, font, color, or drag it
            freely anywhere on the card. You can also select a layer below:
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-gold-300/80">
            <span className="flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5" /> Page Layers ({page.blocks.length})
            </span>
          </div>
          {page.blocks.length === 0 ? (
            <p className="rounded-lg border border-dashed border-gold-500/30 p-3 text-center text-xs text-ivory-200/60">
              No blocks on this page yet. Add elements from the left panel!
            </p>
          ) : (
            <div className="space-y-1.5">
              {[...page.blocks]
                .sort((a, b) => b.zIndex - a.zIndex)
                .map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onSelectBlock(b.id)}
                    className="flex w-full items-center justify-between rounded-lg border border-gold-500/20 bg-maroon-900/40 px-3 py-2 text-left text-xs text-ivory-100 transition hover:border-gold-400/60 hover:bg-maroon-800/50"
                  >
                    <span className="truncate font-medium">{b.label}</span>
                    <span className="ml-2 shrink-0 text-[10px] text-gold-300/75">
                      {b.x}%, {b.y}%
                    </span>
                  </button>
                ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const updateStyle = (patch: Partial<KankotriBlock['style']>) => {
    onUpdateBlock({ style: { ...block.style, ...patch } });
  };

  const snapCenterH = () => {
    onUpdateBlock({ x: Number(((100 - block.width) / 2).toFixed(1)) });
  };

  const applyZone = (zone: 'top' | 'upper' | 'middle' | 'lower' | 'bottom' | 'left' | 'right') => {
    switch (zone) {
      case 'top':
        onUpdateBlock({ x: 10, y: 7, width: 80 });
        break;
      case 'upper':
        onUpdateBlock({ x: 10, y: 24, width: 80 });
        break;
      case 'middle':
        onUpdateBlock({ x: 10, y: 44, width: 80 });
        break;
      case 'lower':
        onUpdateBlock({ x: 10, y: 65, width: 80 });
        break;
      case 'bottom':
        onUpdateBlock({ x: 10, y: 83, width: 80 });
        break;
      case 'left':
        onUpdateBlock({ x: 7, width: 41 });
        break;
      case 'right':
        onUpdateBlock({ x: 52, width: 41 });
        break;
    }
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    targetField: 'imageDataUrl' | 'customImageUrl' = 'imageDataUrl',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateBlock({ [targetField]: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Header Actions */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-gold-500/30 bg-maroon-900/70 p-2.5">
        <div className="min-w-0">
          <input
            type="text"
            value={block.label}
            onChange={(e) => onUpdateBlock({ label: e.target.value })}
            className="w-full bg-transparent text-xs font-semibold text-gold-200 focus:outline-none"
          />
          <div className="text-[10px] uppercase tracking-wider text-ivory-200/60">{block.type} block</div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onBringLayer('front')}
            title="Bring to Front"
            className="rounded p-1.5 text-ivory-200 hover:bg-maroon-800 hover:text-gold-200"
          >
            <ArrowUpToLine className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onBringLayer('back')}
            title="Send to Back"
            className="rounded p-1.5 text-ivory-200 hover:bg-maroon-800 hover:text-gold-200"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onDuplicateBlock}
            title="Duplicate Element"
            className="rounded p-1.5 text-ivory-200 hover:bg-maroon-800 hover:text-gold-200"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onDeleteBlock}
            title="Delete Element"
            className="rounded p-1.5 text-rose-300 hover:bg-rose-950 hover:text-rose-200"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Placement Section ("Where to Place What") */}
      <div className="space-y-2.5 rounded-xl border border-gold-500/20 bg-maroon-900/40 p-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-gold-300">
            <Move className="h-3.5 w-3.5" /> Placement & Size (સ્થાન)
          </span>
          <button
            type="button"
            onClick={snapCenterH}
            className="rounded bg-gold-500/20 px-2 py-0.5 text-[10px] font-semibold text-gold-200 hover:bg-gold-500/35"
          >
            Center H
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <label className="space-y-1">
            <span className="text-ivory-200/70">Left X ({block.x}%)</span>
            <input
              type="range"
              min={2}
              max={90}
              step={0.5}
              value={block.x}
              onChange={(e) => onUpdateBlock({ x: Number(e.target.value) })}
              className="w-full accent-gold-400"
            />
          </label>
          <label className="space-y-1">
            <span className="text-ivory-200/70">Top Y ({block.y}%)</span>
            <input
              type="range"
              min={2}
              max={92}
              step={0.5}
              value={block.y}
              onChange={(e) => onUpdateBlock({ y: Number(e.target.value) })}
              className="w-full accent-gold-400"
            />
          </label>
          <label className="space-y-1">
            <span className="text-ivory-200/70">Width ({block.width}%)</span>
            <input
              type="range"
              min={15}
              max={96}
              step={0.5}
              value={block.width}
              onChange={(e) => onUpdateBlock({ width: Number(e.target.value) })}
              className="w-full accent-gold-400"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-ivory-200/70">Rotate:</span>
          {([0, -90, 90, 180] as const).map((deg) => (
            <button
              key={deg}
              type="button"
              onClick={() => updateStyle({ rotation: deg })}
              className={`rounded border px-2 py-0.5 text-[10px] ${
                (block.style.rotation || 0) === deg
                  ? 'border-gold-400 bg-gold-500 font-bold text-maroon-950'
                  : 'border-gold-500/25 bg-maroon-950/60 text-ivory-200'
              }`}
            >
              {deg}°
            </button>
          ))}
        </div>

        <div>
          <span className="mb-1 block text-[10px] text-ivory-200/60">Quick Zone Placement:</span>
          <div className="flex flex-wrap gap-1">
            {(['top', 'upper', 'middle', 'lower', 'bottom', 'left', 'right'] as const).map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => applyZone(z)}
                className="rounded border border-gold-500/25 bg-maroon-950/60 px-2 py-0.5 text-[10px] capitalize text-ivory-200 hover:border-gold-400 hover:text-gold-200"
              >
                {z}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Block-Specific Content Editor */}
      <div className="space-y-3 rounded-xl border border-gold-500/20 bg-maroon-900/40 p-3">
        <div className="text-xs font-semibold text-gold-300">Content (લખાણ / વિગત)</div>

        {(block.type === 'mantra' || block.type === 'text') && (
          <>
            {block.type === 'mantra' && (
              <div className="grid grid-cols-2 gap-2">
                <label className="block space-y-1 text-xs">
                  <span className="text-ivory-200/75">Left Blessing</span>
                  <input
                    type="text"
                    value={block.leftSubText || ''}
                    onChange={(e) => onUpdateBlock({ leftSubText: e.target.value })}
                    placeholder="॥ જય સવૈયાનાથ દાદા ॥"
                    className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2 py-1.5 font-gujaratiSerif text-xs text-ivory-100"
                  />
                </label>
                <label className="block space-y-1 text-xs">
                  <span className="text-ivory-200/75">Right Blessing</span>
                  <input
                    type="text"
                    value={block.rightSubText || ''}
                    onChange={(e) => onUpdateBlock({ rightSubText: e.target.value })}
                    placeholder="પાર પાડજો..."
                    className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2 py-1.5 font-gujaratiSerif text-xs text-ivory-100"
                  />
                </label>
              </div>
            )}
            <label className="block space-y-1 text-xs">
              <span className="text-ivory-200/75">Primary Gujarati Text</span>
              <textarea
                rows={2}
                value={block.text || ''}
                onChange={(e) => onUpdateBlock({ text: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 p-2 font-gujaratiSerif text-sm text-ivory-100 focus:border-gold-400 focus:outline-none"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-ivory-200/75">Sub-text / Verse (Optional)</span>
              <textarea
                rows={3}
                value={block.subText || ''}
                onChange={(e) => onUpdateBlock({ subText: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 p-2 font-gujaratiSerif text-xs text-ivory-100 focus:border-gold-400 focus:outline-none"
              />
            </label>
            <div className="space-y-1">
              <span className="text-[10px] text-ivory-200/60">Quick Insert Gujarati Phrase:</span>
              <div className="flex flex-wrap gap-1">
                {GUJARATI_QUICK_PHRASES.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => onUpdateBlock({ text: phrase })}
                    className="rounded border border-gold-500/20 bg-maroon-950/70 px-2 py-0.5 font-gujaratiSerif text-[10px] text-gold-200 hover:border-gold-400"
                  >
                    {phrase}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {block.type === 'motif' && (
          <div className="space-y-2.5 text-xs">
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Choose Traditional Vector Motif</span>
              <select
                value={block.motifKind || 'ganesha'}
                onChange={(e) =>
                  onUpdateBlock({ motifKind: e.target.value as MotifKind, customImageUrl: undefined })
                }
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950 px-2.5 py-2 text-xs text-ivory-100"
              >
                <option value="ganesha">શ્રી ગણેશજી (Classic Ganesha)</option>
                <option value="ganesha-ornate">મંડળ ગણેશજી (Ornate Mandala Ganesha)</option>
                <option value="kalash-swastik">મંગળ કળશ અને સ્વસ્તિક (Kalash &amp; Swastik)</option>
                <option value="haldi-kalash">હલ્દી રસ્મ (Haldi Bowls)</option>
                <option value="dandiya-garba">રાસ ગરબા (Dandiya Sticks)</option>
                <option value="dhol-shehnai">માંગલિક ઢોલ (Ceremonial Dhol)</option>
                <option value="palanquin-car">જાન પ્રસ્થાન (Wedding Car / Jaan)</option>
                <option value="hast-melap">હસ્ત મેળાપ (Sacred Hands)</option>
                <option value="feast-thali">ભોજન / થાળી (Royal Feast)</option>
                <option value="om-crest">ॐ પ્રતીક (Sacred Om Crest)</option>
                <option value="shree-crest">શ્રી પ્રતીક (Shree Emblem)</option>
                <option value="peacock-divider">સુશોભન રેખા (Ornate Divider)</option>
                <option value="floral-toran">ફૂલ તોરણ (Floral Toran)</option>
                <option value="mandap-arch">મંડપ કમાન (Mandap Arch)</option>
                <option value="diya-lamp">મંગળ દીપ (Diya Lamp)</option>
                <option value="lotus-crest">કમળ પ્રતીક (Lotus Crest)</option>
              </select>
            </label>

            <div className="space-y-1.5 rounded-lg border border-gold-500/25 bg-maroon-950/60 p-2.5">
              <span className="block text-[11px] font-semibold text-gold-200">
                Or Replace with Custom Ganesha / Kalash Photo:
              </span>
              <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-gold-400/50 bg-maroon-900/60 px-2.5 py-2 text-[11px] font-medium text-gold-200 hover:bg-gold-500/15">
                <Upload className="h-3.5 w-3.5" />
                <span>{block.customImageUrl ? 'Change Custom Image' : 'Upload Custom Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'customImageUrl')}
                  className="hidden"
                />
              </label>
              {block.customImageUrl && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-ivory-200/75">Crop Shape:</span>
                    <select
                      value={block.imageShape || 'none'}
                      onChange={(e) =>
                        onUpdateBlock({
                          imageShape: e.target.value as KankotriBlock['imageShape'],
                        })
                      }
                      className="rounded border border-gold-500/30 bg-maroon-900 px-2 py-1 text-[10px] text-ivory-100"
                    >
                      <option value="none">Original</option>
                      <option value="circle">Circle</option>
                      <option value="arch">Rajwadi Arch</option>
                      <option value="rounded">Rounded</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateBlock({ customImageUrl: undefined })}
                    className="text-[11px] text-rose-300 underline"
                  >
                    Revert to Vector Motif
                  </button>
                </div>
              )}
            </div>

            <label className="block space-y-1">
              <span className="text-ivory-200/75">Motif / Image Size ({block.motifSize || 72}px)</span>
              <input
                type="range"
                min={28}
                max={200}
                value={block.motifSize || 72}
                onChange={(e) => onUpdateBlock({ motifSize: Number(e.target.value) })}
                className="w-full accent-gold-400"
              />
            </label>
          </div>
        )}

        {block.type === 'couple' && (
          <div className="space-y-2 text-xs">
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Groom (વરનું નામ)</span>
              <input
                type="text"
                value={block.groomLine || ''}
                onChange={(e) => onUpdateBlock({ groomLine: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2.5 py-1.5 font-gujaratiSerif text-ivory-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Groom Parents (Optional)</span>
              <input
                type="text"
                value={block.groomParentsLine || ''}
                onChange={(e) => onUpdateBlock({ groomParentsLine: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2.5 py-1.5 font-gujaratiSerif text-ivory-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Connector (સંગે / શુભ પરિણય)</span>
              <input
                type="text"
                value={block.connectorLine || ''}
                onChange={(e) => onUpdateBlock({ connectorLine: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2.5 py-1.5 font-gujaratiSerif text-ivory-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Bride (કન્યાનું નામ)</span>
              <input
                type="text"
                value={block.brideLine || ''}
                onChange={(e) => onUpdateBlock({ brideLine: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2.5 py-1.5 font-gujaratiSerif text-ivory-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Bride Parents (Optional)</span>
              <input
                type="text"
                value={block.brideParentsLine || ''}
                onChange={(e) => onUpdateBlock({ brideParentsLine: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2.5 py-1.5 font-gujaratiSerif text-ivory-100"
              />
            </label>
          </div>
        )}

        {block.type === 'events' && (
          <div className="space-y-2.5 text-xs">
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Heading (શીર્ષક)</span>
              <input
                type="text"
                value={block.eventsHeading || ''}
                onChange={(e) => onUpdateBlock({ eventsHeading: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2.5 py-1.5 font-gujaratiSerif text-ivory-100"
              />
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-ivory-200/75">Columns:</span>
              {([1, 2, 3] as const).map((cols) => (
                <button
                  key={cols}
                  type="button"
                  onClick={() => onUpdateBlock({ columns: cols })}
                  className={`rounded px-2 py-1 text-[11px] ${
                    (block.columns || 1) === cols
                      ? 'bg-gold-500 font-semibold text-maroon-950'
                      : 'bg-maroon-950 text-ivory-200'
                  }`}
                >
                  {cols === 3 ? '3×2 Classic Grid' : `${cols} Col`}
                </button>
              ))}
            </div>
            <div className="space-y-1">
              <span className="text-ivory-200/75">Filter Events on this Block (empty = all):</span>
              <div className="space-y-1 rounded-lg border border-gold-500/20 bg-maroon-950/50 p-2">
                {events.map((ev) => {
                  const selected = block.eventIds?.includes(ev.id) ?? false;
                  return (
                    <label key={ev.id} className="flex items-center gap-2 text-[11px]">
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={(e) => {
                          const current = block.eventIds || [];
                          const next = e.target.checked
                            ? [...current, ev.id]
                            : current.filter((id) => id !== ev.id);
                          onUpdateBlock({ eventIds: next });
                        }}
                        className="accent-gold-400"
                      />
                      <span className="truncate font-gujaratiSerif">{ev.titleGu}</span>
                    </label>
                  );
                })}
              </div>
              <p className="text-[10px] text-ivory-200/60">
                Tip: Add, edit, or delete events in the “Master Data” tab on the top-right.
              </p>
            </div>
          </div>
        )}

        {block.type === 'family' && (
          <div className="space-y-2.5 text-xs">
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Section Heading</span>
              <input
                type="text"
                value={block.familyHeading || ''}
                onChange={(e) => onUpdateBlock({ familyHeading: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2.5 py-1.5 font-gujaratiSerif text-ivory-100"
              />
            </label>
            <div className="flex items-center gap-2">
              <span className="text-ivory-200/75">Layout:</span>
              <button
                type="button"
                onClick={() => onUpdateBlock({ familyLayout: 'stacked' })}
                className={`rounded px-2 py-1 text-[11px] ${
                  (block.familyLayout || 'stacked') === 'stacked'
                    ? 'bg-gold-500 font-semibold text-maroon-950'
                    : 'bg-maroon-950 text-ivory-200'
                }`}
              >
                Stacked Lines
              </button>
              <button
                type="button"
                onClick={() => onUpdateBlock({ familyLayout: 'paired-2col' })}
                className={`rounded px-2 py-1 text-[11px] ${
                  block.familyLayout === 'paired-2col'
                    ? 'bg-gold-500 font-semibold text-maroon-950'
                    : 'bg-maroon-950 text-ivory-200'
                }`}
              >
                2-Col Pairs (Use | )
              </button>
            </div>
            {(block.familyGroups || []).map((grp, idx) => (
              <div
                key={grp.id}
                className="space-y-1.5 rounded-lg border border-gold-500/25 bg-maroon-950/60 p-2"
              >
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={grp.title}
                    onChange={(e) => {
                      const next = [...(block.familyGroups || [])];
                      next[idx] = { ...grp, title: e.target.value };
                      onUpdateBlock({ familyGroups: next });
                    }}
                    className="flex-1 rounded border border-gold-500/25 bg-maroon-900 px-2 py-1 font-gujaratiSerif text-xs text-gold-200"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = (block.familyGroups || []).filter((g) => g.id !== grp.id);
                      onUpdateBlock({ familyGroups: next });
                    }}
                    className="rounded p-1 text-rose-300 hover:bg-rose-950"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={grp.lines.join('\n')}
                  onChange={(e) => {
                    const next = [...(block.familyGroups || [])];
                    next[idx] = { ...grp, lines: e.target.value.split('\n') };
                    onUpdateBlock({ familyGroups: next });
                  }}
                  placeholder="One line per name / note"
                  className="w-full rounded border border-gold-500/20 bg-maroon-900/70 p-1.5 font-gujaratiSerif text-[11px] text-ivory-100"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                onUpdateBlock({
                  familyGroups: [
                    ...(block.familyGroups || []),
                    {
                      id: `fg-${Date.now()}`,
                      title: 'અભિલાષી (Family Group)',
                      lines: ['શ્રી ... તથા પરિવાર'],
                    },
                  ],
                })
              }
              className="flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-gold-400/50 py-1.5 text-xs text-gold-200 hover:bg-gold-500/10"
            >
              <Plus className="h-3.5 w-3.5" /> Add Family / Tahuko Group
            </button>
          </div>
        )}

        {block.type === 'venue' && (
          <div className="space-y-2 text-xs">
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Heading</span>
              <input
                type="text"
                value={block.venueHeading || ''}
                onChange={(e) => onUpdateBlock({ venueHeading: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2 py-1.5 font-gujaratiSerif text-ivory-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Venue Name (શુભ સ્થળ)</span>
              <input
                type="text"
                value={block.venueName || ''}
                onChange={(e) => onUpdateBlock({ venueName: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2 py-1.5 font-gujaratiSerif text-ivory-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Address (સરનામું)</span>
              <textarea
                rows={2}
                value={block.venueAddress || ''}
                onChange={(e) => onUpdateBlock({ venueAddress: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2 py-1.5 font-gujaratiSerif text-ivory-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Date & Time (તારીખ અને સમય)</span>
              <input
                type="text"
                value={block.venueDateTime || ''}
                onChange={(e) => onUpdateBlock({ venueDateTime: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2 py-1.5 font-gujaratiSerif text-ivory-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Contact Phone (Tap-to-Call in PDF)</span>
              <input
                type="text"
                value={block.venuePhone || ''}
                onChange={(e) => onUpdateBlock({ venuePhone: e.target.value })}
                placeholder="e.g., +91 98250 11223"
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2 py-1.5 text-ivory-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-ivory-200/75">
                Google Maps Link (blank = auto directions from current location)
              </span>
              <input
                type="text"
                value={block.venueMapUrl || ''}
                onChange={(e) => onUpdateBlock({ venueMapUrl: e.target.value })}
                placeholder="https://maps.google.com/..."
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2 py-1.5 text-[11px] text-ivory-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Footer Note</span>
              <input
                type="text"
                value={block.venueNote || ''}
                onChange={(e) => onUpdateBlock({ venueNote: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2 py-1.5 font-gujaratiSerif text-ivory-100"
              />
            </label>
          </div>
        )}

        {block.type === 'badge' && (
          <div className="space-y-2 text-xs">
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Top Caption</span>
              <input
                type="text"
                value={block.badgeTop || ''}
                onChange={(e) => onUpdateBlock({ badgeTop: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2 py-1.5 font-gujaratiSerif text-ivory-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Main Seal Text (e.g. Date)</span>
              <input
                type="text"
                value={block.badgeMain || ''}
                onChange={(e) => onUpdateBlock({ badgeMain: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2 py-1.5 font-gujaratiSerif text-ivory-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Bottom Caption</span>
              <input
                type="text"
                value={block.badgeBottom || ''}
                onChange={(e) => onUpdateBlock({ badgeBottom: e.target.value })}
                className="w-full rounded-lg border border-gold-500/30 bg-maroon-950/80 px-2 py-1.5 font-gujaratiSerif text-ivory-100"
              />
            </label>
          </div>
        )}

        {block.type === 'image' && (
          <div className="space-y-2.5 text-xs">
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gold-400/50 bg-maroon-950/60 px-3 py-3 text-gold-200 hover:bg-gold-500/10">
              <Upload className="h-4 w-4" />
              <span>Upload Custom Photo / QR / Crest</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() =>
                onUpdateBlock({
                  imageDataUrl: '/shubh-vivah-emblem.png',
                  motifSize: block.motifSize || 152,
                })
              }
              className="w-full rounded-lg border border-gold-500/35 bg-maroon-950/70 px-3 py-1.5 text-[11px] font-medium text-gold-200 hover:border-gold-400 hover:bg-gold-500/15"
            >
              Use Shubh Vivah Ganesha Emblem (Main Card)
            </button>
            <label className="block space-y-1">
              <span className="text-ivory-200/75">Image Height ({block.motifSize || 152}px)</span>
              <input
                type="range"
                min={48}
                max={260}
                value={block.motifSize || 152}
                onChange={(e) => onUpdateBlock({ motifSize: Number(e.target.value) })}
                className="w-full accent-gold-400"
              />
            </label>
            {block.imageDataUrl && (
              <button
                type="button"
                onClick={() => onUpdateBlock({ imageDataUrl: undefined })}
                className="text-[11px] text-rose-300 underline"
              >
                Remove Uploaded Image
              </button>
            )}
          </div>
        )}
      </div>

      {/* Typography & Box Style */}
      <div className="space-y-3 rounded-xl border border-gold-500/20 bg-maroon-900/40 p-3 text-xs">
        <div className="font-semibold text-gold-300">
          {block.type === 'couple'
            ? 'Var-Kanya Calligraphy Styles (કેલીગ્રાફી)'
            : 'Typography & Calligraphy'}
        </div>

        {/* Visual Live Calligraphy Picker */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-ivory-200/75">
            <span>Tap a Calligraphy Style to Preview Live:</span>
          </div>
          <div className="grid max-h-60 grid-cols-1 gap-1.5 overflow-y-auto pr-1">
            {GUJARATI_CALLIGRAPHY_STYLES.map((cs) => {
              const isActive = block.style.fontFamily === cs.fontFamily;
              const previewText =
                block.type === 'couple'
                  ? block.groomLine || 'ચિ. નવદીપ સંગે ચિ. મિતલ'
                  : block.text?.split('\n')[0]?.slice(0, 32) || 'ચિ. નવદીપ સંગે ચિ. મિતલ';
              return (
                <button
                  key={cs.fontFamily}
                  type="button"
                  onClick={() =>
                    updateStyle({
                      fontFamily: cs.fontFamily,
                      fontWeight: cs.recommendedWeight,
                    })
                  }
                  className={`flex flex-col rounded-lg border px-2.5 py-2 text-left transition ${
                    isActive
                      ? 'border-gold-400 bg-gold-500/20 ring-1 ring-gold-400/60'
                      : 'border-gold-500/20 bg-maroon-950/60 hover:border-gold-400/50 hover:bg-maroon-900/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className={isActive ? 'font-bold text-gold-200' : 'font-semibold text-gold-300/90'}>
                      {cs.fontFamily}
                    </span>
                    <span className="text-ivory-200/60">{cs.tag}</span>
                  </div>
                  <div
                    style={{
                      fontFamily: `"${cs.fontFamily}", "Noto Serif Gujarati", sans-serif`,
                      fontWeight: cs.recommendedWeight,
                    }}
                    className="mt-1 truncate text-base leading-snug text-ivory-100"
                  >
                    {previewText}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <label className="block space-y-1">
          <span className="text-ivory-200/75">Gujarati Font (All Styles)</span>
          <select
            value={block.style.fontFamily}
            onChange={(e) => {
              const picked = GUJARATI_CALLIGRAPHY_STYLES.find((c) => c.fontFamily === e.target.value);
              updateStyle({
                fontFamily: e.target.value as GujaratiFont,
                ...(picked ? { fontWeight: picked.recommendedWeight } : {}),
              });
            }}
            className="w-full rounded-lg border border-gold-500/30 bg-maroon-950 px-2.5 py-1.5 text-ivory-100"
          >
            {GUJARATI_CALLIGRAPHY_STYLES.map((cs) => (
              <option key={cs.fontFamily} value={cs.fontFamily}>
                {cs.label}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-ivory-200/75">Size ({block.style.fontSize}px)</span>
            <input
              type="range"
              min={10}
              max={40}
              value={block.style.fontSize}
              onChange={(e) => updateStyle({ fontSize: Number(e.target.value) })}
              className="w-full accent-gold-400"
            />
          </label>
          <label className="space-y-1">
            <span className="text-ivory-200/75">Opacity ({Math.round(block.style.opacity * 100)}%)</span>
            <input
              type="range"
              min={0.2}
              max={1}
              step={0.05}
              value={block.style.opacity}
              onChange={(e) => updateStyle({ opacity: Number(e.target.value) })}
              className="w-full accent-gold-400"
            />
          </label>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-ivory-200/75">Alignment</span>
          <div className="flex gap-1">
            {(['left', 'center', 'right'] as const).map((al) => (
              <button
                key={al}
                type="button"
                onClick={() => updateStyle({ textAlign: al })}
                className={`rounded p-1.5 ${
                  block.style.textAlign === al
                    ? 'bg-gold-500 text-maroon-950'
                    : 'bg-maroon-950 text-ivory-200'
                }`}
              >
                {al === 'left' && <AlignLeft className="h-3.5 w-3.5" />}
                {al === 'center' && <AlignCenter className="h-3.5 w-3.5" />}
                {al === 'right' && <AlignRight className="h-3.5 w-3.5" />}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-ivory-200/75">Text / Motif Color</span>
            <input
              type="color"
              value={block.style.color}
              onChange={(e) => updateStyle({ color: e.target.value })}
              className="h-6 w-8 cursor-pointer rounded border border-gold-500/40 bg-transparent"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {COLOR_PRESETS.map((c) => (
              <button
                key={c.value}
                type="button"
                title={c.label}
                onClick={() => updateStyle({ color: c.value })}
                style={{ backgroundColor: c.value }}
                className="h-5 w-5 rounded-full border border-white/40 transition hover:scale-110"
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() =>
              updateStyle({
                backgroundColor:
                  block.style.backgroundColor === 'transparent'
                    ? 'rgba(212, 175, 55, 0.12)'
                    : 'transparent',
              })
            }
            className={`rounded-lg border px-2 py-1.5 text-[11px] ${
              block.style.backgroundColor !== 'transparent'
                ? 'border-gold-400 bg-gold-500/20 text-gold-200'
                : 'border-gold-500/25 bg-maroon-950/60 text-ivory-200/75'
            }`}
          >
            {block.style.backgroundColor !== 'transparent' ? '✓ Card Tint On' : 'Add Card Tint'}
          </button>
          <button
            type="button"
            onClick={() =>
              updateStyle({
                borderColor: block.style.borderColor === 'transparent' ? '#D4AF37' : 'transparent',
              })
            }
            className={`rounded-lg border px-2 py-1.5 text-[11px] ${
              block.style.borderColor !== 'transparent'
                ? 'border-gold-400 bg-gold-500/20 text-gold-200'
                : 'border-gold-500/25 bg-maroon-950/60 text-ivory-200/75'
            }`}
          >
            {block.style.borderColor !== 'transparent' ? '✓ Gold Border On' : 'Add Gold Border'}
          </button>
        </div>
      </div>
    </div>
  );
};
