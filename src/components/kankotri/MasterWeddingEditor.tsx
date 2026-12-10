import React from 'react';
import { ArrowDown, ArrowUp, Image as ImageIcon, Plus, RefreshCw, Sparkles, Trash2, Upload } from 'lucide-react';
import { useInvitationStore } from '../../store/useInvitationStore';
import type { PreweddingPhoto, WeddingEvent } from '../../types/invitation';

export const MasterWeddingEditor: React.FC<{ onSynced?: () => void }> = ({ onSynced }) => {
  const {
    data,
    updateCouple,
    updateReception,
    addEvent,
    updateEvent,
    deleteEvent,
    reorderEvent,
    addPhoto,
    updatePhoto,
    deletePhoto,
    reorderPhoto,
    syncMasterToKankotriPages,
  } = useInvitationStore();

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, existingId?: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      if (existingId) {
        updatePhoto(existingId, { url: reader.result });
      } else {
        addPhoto({
          id: `pw-${Date.now()}`,
          url: reader.result,
          title: 'Pre-Wedding Moment',
          caption: 'A cherished memory before our forever begins.',
          location: 'Gujarat, India',
          frameStyle: 'arch',
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddEvent = () => {
    addEvent({
      id: `evt-${Date.now()}`,
      titleEn: 'New Celebration',
      titleGu: 'નવો માંગલિક પ્રસંગ',
      dateEn: 'Sunday, 14 Feb 2027',
      dateGu: 'રવિવાર, ૧૪ ફેબ્રુઆરી ૨૦૨૭',
      timeEn: '6:00 PM',
      timeGu: 'સાંજે ૬:૦૦ કલાકે',
      venueEn: data.reception.venueNameEn,
      venueGu: 'ધી ઇમ્પીરિયલ રજવાડી બાગ, અમદાવાદ',
      dressCodeEn: 'Festive Indian Ethnic',
      descriptionEn: 'Join us with your family for this joyous ceremony.',
      isReception: false,
    });
  };

  return (
    <div className="space-y-4 pb-10 text-xs">
      <div className="rounded-xl border border-gold-400/35 bg-gradient-to-br from-maroon-900/90 to-maroon-950 p-3">
        <div className="flex items-center gap-1.5 font-semibold text-gold-200">
          <Sparkles className="h-3.5 w-3.5 text-gold-400" />
          Live Sync with Reception Website
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-ivory-200/75">
          Edits here automatically update the 3D English <code className="text-gold-300">/</code>{' '}
          reception website and the Gujarati events list. Click below to push couple &amp; venue names onto existing Kankotri pages.
        </p>
        <button
          type="button"
          onClick={() => {
            syncMasterToKankotriPages();
            onSynced?.();
          }}
          className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-gold-500 px-3 py-1.5 font-semibold text-maroon-950 transition hover:bg-gold-400"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Sync Couple & Venue to Kankotri Pages
        </button>
      </div>

      {/* Couple Details */}
      <div className="space-y-2 rounded-xl border border-gold-500/20 bg-maroon-900/40 p-3">
        <div className="font-semibold text-gold-300">Couple Details (English & Gujarati)</div>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-[11px] text-ivory-200/70">Groom (EN)</span>
            <input
              type="text"
              value={data.couple.groomFullEn}
              onChange={(e) =>
                updateCouple({
                  groomFullEn: e.target.value,
                  groomFirstEn: e.target.value.split(' ')[0] || e.target.value,
                })
              }
              className="w-full rounded border border-gold-500/30 bg-maroon-950/80 px-2 py-1 text-ivory-100"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-ivory-200/70">Groom (GU)</span>
            <input
              type="text"
              value={data.couple.groomNameGu}
              onChange={(e) => updateCouple({ groomNameGu: e.target.value })}
              className="w-full rounded border border-gold-500/30 bg-maroon-950/80 px-2 py-1 font-gujaratiSerif text-ivory-100"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-[11px] text-ivory-200/70">Groom Parents (EN)</span>
          <input
            type="text"
            value={data.couple.groomParentsEn}
            onChange={(e) => updateCouple({ groomParentsEn: e.target.value })}
            className="w-full rounded border border-gold-500/30 bg-maroon-950/80 px-2 py-1 text-ivory-100"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] text-ivory-200/70">Groom Parents (GU)</span>
          <input
            type="text"
            value={data.couple.groomParentsGu}
            onChange={(e) => updateCouple({ groomParentsGu: e.target.value })}
            className="w-full rounded border border-gold-500/30 bg-maroon-950/80 px-2 py-1 font-gujaratiSerif text-ivory-100"
          />
        </label>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <label className="space-y-1">
            <span className="text-[11px] text-ivory-200/70">Bride (EN)</span>
            <input
              type="text"
              value={data.couple.brideFullEn}
              onChange={(e) =>
                updateCouple({
                  brideFullEn: e.target.value,
                  brideFirstEn: e.target.value.split(' ')[0] || e.target.value,
                })
              }
              className="w-full rounded border border-gold-500/30 bg-maroon-950/80 px-2 py-1 text-ivory-100"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-ivory-200/70">Bride (GU)</span>
            <input
              type="text"
              value={data.couple.brideNameGu}
              onChange={(e) => updateCouple({ brideNameGu: e.target.value })}
              className="w-full rounded border border-gold-500/30 bg-maroon-950/80 px-2 py-1 font-gujaratiSerif text-ivory-100"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-[11px] text-ivory-200/70">Bride Parents (EN)</span>
          <input
            type="text"
            value={data.couple.brideParentsEn}
            onChange={(e) => updateCouple({ brideParentsEn: e.target.value })}
            className="w-full rounded border border-gold-500/30 bg-maroon-950/80 px-2 py-1 text-ivory-100"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] text-ivory-200/70">Bride Parents (GU)</span>
          <input
            type="text"
            value={data.couple.brideParentsGu}
            onChange={(e) => updateCouple({ brideParentsGu: e.target.value })}
            className="w-full rounded border border-gold-500/30 bg-maroon-950/80 px-2 py-1 font-gujaratiSerif text-ivory-100"
          />
        </label>
      </div>

      {/* Events List (Add / Delete / Reorder / Edit) */}
      <div className="space-y-2 rounded-xl border border-gold-500/20 bg-maroon-900/40 p-3">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-gold-300">Events ({data.events.length})</span>
          <button
            type="button"
            onClick={handleAddEvent}
            className="flex items-center gap-1 rounded bg-gold-500/20 px-2 py-1 text-[11px] font-semibold text-gold-200 hover:bg-gold-500/35"
          >
            <Plus className="h-3 w-3" /> Add Event
          </button>
        </div>

        <div className="space-y-2.5">
          {data.events.map((ev, idx) => (
            <div
              key={ev.id}
              className="space-y-1.5 rounded-lg border border-gold-500/25 bg-maroon-950/65 p-2.5"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-semibold text-gold-200">
                  #{idx + 1} {ev.isReception ? '★ Reception' : 'Ceremony'}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => reorderEvent(ev.id, 'up')}
                    className="rounded p-1 text-ivory-200/70 hover:bg-maroon-800"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => reorderEvent(ev.id, 'down')}
                    className="rounded p-1 text-ivory-200/70 hover:bg-maroon-800"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteEvent(ev.id)}
                    className="rounded p-1 text-rose-300 hover:bg-rose-950"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={ev.titleGu}
                onChange={(e) => updateEvent(ev.id, { titleGu: e.target.value })}
                placeholder="Gujarati Title"
                className="w-full rounded border border-gold-500/25 bg-maroon-900/70 px-2 py-1 font-gujaratiSerif text-ivory-100"
              />
              <input
                type="text"
                value={ev.titleEn}
                onChange={(e) => updateEvent(ev.id, { titleEn: e.target.value })}
                placeholder="English Title (for /reception)"
                className="w-full rounded border border-gold-500/25 bg-maroon-900/70 px-2 py-1 text-ivory-100"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={ev.dateGu}
                  onChange={(e) => updateEvent(ev.id, { dateGu: e.target.value })}
                  placeholder="Date (GU)"
                  className="w-full rounded border border-gold-500/20 bg-maroon-900/70 px-2 py-1 font-gujaratiSerif text-[11px] text-ivory-100"
                />
                <input
                  type="text"
                  value={ev.timeGu}
                  onChange={(e) => updateEvent(ev.id, { timeGu: e.target.value })}
                  placeholder="Time (GU)"
                  className="w-full rounded border border-gold-500/20 bg-maroon-900/70 px-2 py-1 font-gujaratiSerif text-[11px] text-ivory-100"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={ev.dateEn}
                  onChange={(e) => updateEvent(ev.id, { dateEn: e.target.value })}
                  placeholder="Date (EN)"
                  className="w-full rounded border border-gold-500/20 bg-maroon-900/70 px-2 py-1 text-[11px] text-ivory-100"
                />
                <input
                  type="text"
                  value={ev.timeEn}
                  onChange={(e) => updateEvent(ev.id, { timeEn: e.target.value })}
                  placeholder="Time (EN)"
                  className="w-full rounded border border-gold-500/20 bg-maroon-900/70 px-2 py-1 text-[11px] text-ivory-100"
                />
              </div>
              <input
                type="text"
                value={ev.venueGu}
                onChange={(e) => updateEvent(ev.id, { venueGu: e.target.value })}
                placeholder="Venue (GU)"
                className="w-full rounded border border-gold-500/20 bg-maroon-900/70 px-2 py-1 font-gujaratiSerif text-[11px] text-ivory-100"
              />
              <input
                type="text"
                value={ev.venueEn}
                onChange={(e) => updateEvent(ev.id, { venueEn: e.target.value })}
                placeholder="Venue (EN)"
                className="w-full rounded border border-gold-500/20 bg-maroon-900/70 px-2 py-1 text-[11px] text-ivory-100"
              />
              <input
                type="text"
                value={ev.mapUrl || ''}
                onChange={(e) => updateEvent(ev.id, { mapUrl: e.target.value })}
                placeholder="Google Maps Link (optional — auto directions if blank)"
                className="w-full rounded border border-gold-500/20 bg-maroon-900/70 px-2 py-1 text-[11px] text-ivory-100"
              />
              <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
                <label className="flex items-center gap-1.5 text-gold-200">
                  <input
                    type="checkbox"
                    checked={ev.isReception}
                    onChange={(e) => updateEvent(ev.id, { isReception: e.target.checked })}
                    className="accent-gold-400"
                  />
                  Grand Reception
                </label>
                <select
                  value={ev.iconKind || (ev.isReception ? 'reception' : 'ganesha')}
                  onChange={(e) =>
                    updateEvent(ev.id, { iconKind: e.target.value as WeddingEvent['iconKind'] })
                  }
                  className="rounded border border-gold-500/30 bg-maroon-900 px-1.5 py-0.5 text-[10px] text-ivory-100"
                >
                  <option value="ganesha">Icon: Ganesha</option>
                  <option value="haldi">Icon: Haldi</option>
                  <option value="garba">Icon: Garba Dandiya</option>
                  <option value="jaan">Icon: Jaan Car</option>
                  <option value="hast-melap">Icon: Hast Melap</option>
                  <option value="reception">Icon: Dhol / Shehnai</option>
                  <option value="feast">Icon: Feast Thali</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reception Website Details */}
      <div className="space-y-2 rounded-xl border border-gold-500/20 bg-maroon-900/40 p-3">
        <div className="font-semibold text-gold-300">Reception Website Details (/)</div>
        <label className="block space-y-1">
          <span className="text-[11px] text-ivory-200/70">Headline</span>
          <input
            type="text"
            value={data.reception.headlineEn}
            onChange={(e) => updateReception({ headlineEn: e.target.value })}
            className="w-full rounded border border-gold-500/30 bg-maroon-950/80 px-2 py-1 text-ivory-100"
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-[11px] text-ivory-200/70">Date Display</span>
            <input
              type="text"
              value={data.reception.dateDisplayEn}
              onChange={(e) => updateReception({ dateDisplayEn: e.target.value })}
              className="w-full rounded border border-gold-500/30 bg-maroon-950/80 px-2 py-1 text-ivory-100"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-ivory-200/70">Time Display</span>
            <input
              type="text"
              value={data.reception.timeDisplayEn}
              onChange={(e) => updateReception({ timeDisplayEn: e.target.value })}
              className="w-full rounded border border-gold-500/30 bg-maroon-950/80 px-2 py-1 text-ivory-100"
            />
          </label>
        </div>
        <label className="block space-y-1">
          <span className="text-[11px] text-ivory-200/70">Countdown Target (ISO Date-Time)</span>
          <input
            type="text"
            value={data.reception.isoDateTime}
            onChange={(e) => updateReception({ isoDateTime: e.target.value })}
            className="w-full rounded border border-gold-500/30 bg-maroon-950/80 px-2 py-1 font-mono text-[11px] text-ivory-100"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] text-ivory-200/70">Reception Venue Name</span>
          <input
            type="text"
            value={data.reception.venueNameEn}
            onChange={(e) => updateReception({ venueNameEn: e.target.value })}
            className="w-full rounded border border-gold-500/30 bg-maroon-950/80 px-2 py-1 text-ivory-100"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] text-ivory-200/70">Reception Address</span>
          <input
            type="text"
            value={data.reception.venueAddressEn}
            onChange={(e) => updateReception({ venueAddressEn: e.target.value })}
            className="w-full rounded border border-gold-500/30 bg-maroon-950/80 px-2 py-1 text-ivory-100"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] text-ivory-200/70">Google Maps URL</span>
          <input
            type="text"
            value={data.reception.mapUrl}
            onChange={(e) => updateReception({ mapUrl: e.target.value })}
            className="w-full rounded border border-gold-500/30 bg-maroon-950/80 px-2 py-1 text-ivory-100"
          />
        </label>
      </div>

      {/* Pre-Wedding Photos Manager (Syncs to /) */}
      <div className="space-y-2.5 rounded-xl border border-gold-500/20 bg-maroon-900/40 p-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-semibold text-gold-300">
            <ImageIcon className="h-3.5 w-3.5" /> Pre-Wedding Photos ({data.preweddingPhotos.length})
          </span>
          <label className="flex cursor-pointer items-center gap-1 rounded bg-gold-500/20 px-2 py-1 text-[11px] font-semibold text-gold-200 hover:bg-gold-500/35">
            <Upload className="h-3 w-3" /> Upload Photo
            <input type="file" accept="image/*" onChange={(e) => handlePhotoUpload(e)} className="hidden" />
          </label>
        </div>

        <div className="space-y-2.5">
          {data.preweddingPhotos.map((photo, idx) => (
            <div
              key={photo.id}
              className="space-y-1.5 rounded-lg border border-gold-500/25 bg-maroon-950/65 p-2"
            >
              <div className="flex items-center gap-2">
                <img
                  src={photo.url}
                  alt={photo.title}
                  className="h-12 w-12 shrink-0 rounded-md border border-gold-500/40 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold text-gold-200">
                    #{idx + 1} {photo.title}
                  </div>
                  <label className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[10px] text-gold-300 underline">
                    <Upload className="h-2.5 w-2.5" /> Replace Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoUpload(e, photo.id)}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => reorderPhoto(photo.id, 'up')}
                    className="rounded p-1 text-ivory-200/70 hover:bg-maroon-800"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => reorderPhoto(photo.id, 'down')}
                    className="rounded p-1 text-ivory-200/70 hover:bg-maroon-800"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePhoto(photo.id)}
                    className="rounded p-1 text-rose-300 hover:bg-rose-950"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={photo.title}
                onChange={(e) => updatePhoto(photo.id, { title: e.target.value })}
                placeholder="Photo Title"
                className="w-full rounded border border-gold-500/20 bg-maroon-900/70 px-2 py-1 text-[11px] text-ivory-100"
              />
              <input
                type="text"
                value={photo.caption}
                onChange={(e) => updatePhoto(photo.id, { caption: e.target.value })}
                placeholder="Romantic Caption"
                className="w-full rounded border border-gold-500/20 bg-maroon-900/70 px-2 py-1 text-[11px] text-ivory-100"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={photo.location}
                  onChange={(e) => updatePhoto(photo.id, { location: e.target.value })}
                  placeholder="Location"
                  className="w-full rounded border border-gold-500/20 bg-maroon-900/70 px-2 py-1 text-[11px] text-ivory-100"
                />
                <select
                  value={photo.frameStyle}
                  onChange={(e) =>
                    updatePhoto(photo.id, {
                      frameStyle: e.target.value as PreweddingPhoto['frameStyle'],
                    })
                  }
                  className="w-full rounded border border-gold-500/20 bg-maroon-900/70 px-1.5 py-1 text-[11px] text-ivory-100"
                >
                  <option value="arch">Rajwadi Arch</option>
                  <option value="keepsake">Velvet Keepsake</option>
                  <option value="oval">Royal Oval</option>
                  <option value="panoramic">Panoramic</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
