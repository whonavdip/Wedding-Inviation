import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  CalendarPlus,
  CheckCircle2,
  Clock,
  CloudDownload,
  CloudUpload,
  Download,
  ExternalLink,
  FileJson,
  Heart,
  Image as ImageIcon,
  LayoutGrid,
  MapPin,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { getGitHubContentsApiUrl, getGitHubRawUrl, GITHUB_SOURCE } from '../config/githubSource';
import { useInvitationStore } from '../store/useInvitationStore';
import type {
  EveningHighlight,
  PreweddingPhoto,
  ReceptionJsonBundle,
  ReceptionSectionsConfig,
} from '../types/invitation';
import { buildIcsContent, compressImageToDataUrl } from '../utils/imageUtils';

function toUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export const UpdateReceptionDetailsPage: React.FC = () => {
  const {
    data,
    updateCouple,
    updateReception,
    updateSections,
    addEveningItem,
    updateEveningItem,
    deleteEveningItem,
    addPhoto,
    updatePhoto,
    deletePhoto,
    reorderPhoto,
    applyReceptionBundle,
    buildReceptionJsonPayload,
    syncFromGitHubRestApi,
  } = useInvitationStore();

  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'info' | 'err'; text: string } | null>(
    null,
  );
  const [githubOwner, setGithubOwner] = useState<string>(GITHUB_SOURCE.owner);
  const [githubRepo, setGithubRepo] = useState<string>(GITHUB_SOURCE.repo);
  const [githubBranch, setGithubBranch] = useState<string>(GITHUB_SOURCE.branch);
  const [githubToken, setGithubToken] = useState('');
  const [publishing, setPublishing] = useState(false);

  const handlePullFromGitHub = async () => {
    const res = await syncFromGitHubRestApi();
    if (res.ok) {
      showStatus('ok', 'Synced latest reception-data.json directly from GitHub REST API!');
    } else {
      showStatus('err', res.error || 'Could not fetch from GitHub REST API.');
    }
  };

  const handleSyncImagesFromGitHubFolder = async () => {
    try {
      const res = await fetch(`${getGitHubContentsApiUrl(GITHUB_SOURCE.imagesDir)}&t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        showStatus('err', `GitHub API returned ${res.status} while listing public/images.`);
        return;
      }
      const files = (await res.json()) as Array<{ name: string; type: string; path: string }>;
      const imageFiles = files.filter(
        (f) => f.type === 'file' && /\.(png|jpe?g|webp|gif)$/i.test(f.name),
      );
      const existingUrls = new Set(data.preweddingPhotos.map((p) => p.url));
      let addedCount = 0;

      for (const file of imageFiles) {
        const localUrl = `/images/${file.name}`;
        const rawUrl = getGitHubRawUrl(file.path);
        if (!existingUrls.has(localUrl) && !existingUrls.has(rawUrl)) {
          addPhoto({
            id: `pw-gh-${Date.now()}-${addedCount}`,
            url: rawUrl,
            title: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '),
            caption: 'Cherished pre-wedding moment.',
            location: 'Gujarat, India',
            frameStyle: 'arch',
          });
          addedCount += 1;
        }
      }

      showStatus(
        addedCount > 0 ? 'ok' : 'info',
        addedCount > 0
          ? `Imported ${addedCount} new photo(s) from GitHub public/images! Click "Save to JSON" or Publish.`
          : 'All photos in GitHub public/images are already listed in your gallery.',
      );
    } catch (err) {
      showStatus('err', err instanceof Error ? err.message : 'Failed to list GitHub images.');
    }
  };

  useEffect(() => {
    document.title = 'Update Reception Details & Photos (JSON)';
  }, []);

  const showStatus = (kind: 'ok' | 'info' | 'err', text: string) => {
    setStatusMsg({ kind, text });
    window.setTimeout(() => setStatusMsg(null), 6000);
  };

  const handlePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    existingId?: string,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressedUrl = await compressImageToDataUrl(file, 1400, 0.84);
      if (existingId) {
        updatePhoto(existingId, { url: compressedUrl });
        showStatus('ok', 'Photo replaced & compressed! Click "Save to JSON" to persist.');
      } else {
        addPhoto({
          id: `pw-${Date.now()}`,
          url: compressedUrl,
          title: 'Pre-Wedding Moment',
          caption: 'A cherished memory before our forever begins.',
          location: 'Gujarat, India',
          frameStyle: 'arch',
        });
        showStatus('ok', 'New photo added & compressed! Click "Save to JSON" to persist.');
      }
    } catch (err) {
      showStatus('err', err instanceof Error ? err.message : 'Failed to process photo.');
    }
    e.target.value = '';
  };

  const handleTestIcsDownload = () => {
    const ics = buildIcsContent({
      title: `${data.couple.groomFirstEn} & ${data.couple.brideFirstEn} — ${data.reception.headlineEn}`,
      isoDateTime: data.reception.isoDateTime,
      location: `${data.reception.venueNameEn}, ${data.reception.venueAddressEn}`,
      description: data.reception.subtitleEn,
    });
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.couple.groomFirstEn}-${data.couple.brideFirstEn}-Reception.ics`;
    a.click();
    URL.revokeObjectURL(url);
    showStatus('ok', 'Downloaded .ICS calendar invite for verification!');
  };

  const handleSaveToJson = async () => {
    const payload = buildReceptionJsonPayload();
    applyReceptionBundle(payload);

    // Attempt local Vite disk save if running on npm run dev
    try {
      const res = await fetch('/__local/save-reception-json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const json = (await res.json()) as { ok?: boolean; path?: string };
        if (json.ok) {
          showStatus(
            'ok',
            'Saved directly to public/reception-data.json on disk & updated live Reception preview!',
          );
          return;
        }
      }
    } catch {
      // Static production mode (no Vite dev server)
    }

    showStatus(
      'info',
      'Saved to this browser! To update all guests on GitHub Pages, publish via GitHub Token below or download reception-data.json.',
    );
  };

  const handleDownloadJsonFile = () => {
    const payload = buildReceptionJsonPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reception-data.json';
    a.click();
    URL.revokeObjectURL(url);
    showStatus('ok', 'Downloaded reception-data.json! Place it in public/reception-data.json.');
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      try {
        const parsed = JSON.parse(reader.result) as ReceptionJsonBundle;
        if (!parsed.couple || !parsed.reception) {
          showStatus('err', 'Invalid reception-data.json format.');
          return;
        }
        applyReceptionBundle({
          ...parsed,
          updatedAt: new Date().toISOString(),
        });
        showStatus('ok', 'Imported reception-data.json into editor & live preview!');
      } catch (err) {
        showStatus('err', err instanceof Error ? err.message : 'Failed to parse JSON.');
      }
    };
    reader.readAsText(file);
  };

  const handlePublishToGitHub = async () => {
    const token = githubToken.trim();
    if (!token) {
      showStatus('err', 'Please paste a GitHub Personal Access Token (Contents: Read & Write).');
      return;
    }

    setPublishing(true);
    try {
      const payload = buildReceptionJsonPayload();
      applyReceptionBundle(payload);
      const apiUrl = `https://api.github.com/repos/${githubOwner.trim()}/${githubRepo.trim()}/contents/public/reception-data.json`;

      let existingSha: string | undefined;
      const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(githubBranch.trim())}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
        },
      });
      if (getRes.ok) {
        const fileMeta = (await getRes.json()) as { sha?: string };
        existingSha = fileMeta.sha;
      }

      const contentBase64 = toUtf8Base64(JSON.stringify(payload, null, 2));
      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: 'Update reception-data.json via /update-reception-details',
          content: contentBase64,
          branch: githubBranch.trim(),
          ...(existingSha ? { sha: existingSha } : {}),
        }),
      });

      if (!putRes.ok) {
        const errBody = await putRes.text();
        throw new Error(`GitHub API ${putRes.status}: ${errBody}`);
      }

      showStatus(
        'ok',
        'Published public/reception-data.json to GitHub! GitHub Pages will redeploy live in ~1 minute.',
      );
    } catch (err) {
      showStatus('err', err instanceof Error ? err.message : 'GitHub publish failed.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFFDF9] via-[#FDF3E3] to-[#F8E9CF] text-maroon-950">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-gold-500/35 bg-[#FFFDF8]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 min-w-[3.25rem] items-center justify-center whitespace-nowrap rounded-full border border-gold-500/60 bg-maroon-800 px-2.5 font-serif text-xs font-bold tracking-wider text-gold-100">
              {(data.couple.monogram || `${data.couple.groomFirstEn.charAt(0)} ♥ ${data.couple.brideFirstEn.charAt(0)}`).trim()}
            </span>
            <div>
              <h1 className="font-display text-base font-bold text-maroon-900 sm:text-lg">
                Update Reception Details &amp; Photos
              </h1>
              <p className="text-[11px] text-maroon-700/80">
                Edits names, date, `.ics` calendar info, venue, and pre-wedding photos in{' '}
                <code>public/reception-data.json</code>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePullFromGitHub}
              className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/60 bg-white px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-maroon-900 shadow-sm hover:bg-gold-100/60"
            >
              <CloudDownload className="h-3.5 w-3.5 text-gold-600" /> Pull GitHub JSON
            </button>
            <button
              type="button"
              onClick={handleSaveToJson}
              className="inline-flex items-center gap-1.5 rounded-full bg-maroon-800 px-4 py-2 text-xs font-bold uppercase tracking-wider text-gold-100 shadow-md transition hover:bg-maroon-700"
            >
              <Save className="h-3.5 w-3.5 text-gold-300" /> Save to JSON
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/60 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-maroon-900 shadow-sm hover:bg-gold-100/60"
            >
              <span>Preview Reception</span>
              <ExternalLink className="h-3.5 w-3.5 text-gold-600" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        {statusMsg && (
          <div
            className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-sm ${
              statusMsg.kind === 'ok'
                ? 'border-emerald-600/35 bg-emerald-50 text-emerald-900'
                : statusMsg.kind === 'err'
                  ? 'border-rose-500/40 bg-rose-50 text-rose-900'
                  : 'border-gold-500/50 bg-amber-50 text-maroon-900'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* 1. Couple Details */}
        <section className="rounded-3xl border border-gold-500/45 bg-white/92 p-6 shadow-lg">
          <div className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-maroon-900">
            <Heart className="h-5 w-5 fill-maroon-700 text-maroon-700" />
            <span>1. Couple Names &amp; Parents</span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">Groom Full Name</span>
              <input
                type="text"
                value={data.couple.groomFullEn}
                onChange={(e) =>
                  updateCouple({
                    groomFullEn: e.target.value,
                    groomFirstEn: e.target.value.split(' ')[0] || e.target.value,
                  })
                }
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">Groom First Name (Hero Display)</span>
              <input
                type="text"
                value={data.couple.groomFirstEn}
                onChange={(e) => updateCouple({ groomFirstEn: e.target.value })}
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>
            <label className="space-y-1 text-xs md:col-span-2">
              <span className="font-semibold text-maroon-800">Groom Parents</span>
              <input
                type="text"
                value={data.couple.groomParentsEn}
                onChange={(e) => updateCouple({ groomParentsEn: e.target.value })}
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">Bride Full Name</span>
              <input
                type="text"
                value={data.couple.brideFullEn}
                onChange={(e) =>
                  updateCouple({
                    brideFullEn: e.target.value,
                    brideFirstEn: e.target.value.split(' ')[0] || e.target.value,
                  })
                }
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">Bride First Name (Hero Display)</span>
              <input
                type="text"
                value={data.couple.brideFirstEn}
                onChange={(e) => updateCouple({ brideFirstEn: e.target.value })}
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>
            <label className="space-y-1 text-xs md:col-span-2">
              <span className="font-semibold text-maroon-800">Bride Parents</span>
              <input
                type="text"
                value={data.couple.brideParentsEn}
                onChange={(e) => updateCouple({ brideParentsEn: e.target.value })}
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">Monogram (Wax Seal &amp; Nav)</span>
              <input
                type="text"
                value={data.couple.monogram}
                onChange={(e) => updateCouple({ monogram: e.target.value })}
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">Hero Tagline</span>
              <input
                type="text"
                value={data.couple.familyTaglineEn}
                onChange={(e) => updateCouple({ familyTaglineEn: e.target.value })}
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>
          </div>
        </section>

        {/* 2. Reception Date, .ICS & Venue */}
        <section className="rounded-3xl border border-gold-500/45 bg-white/92 p-6 shadow-lg">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display text-xl font-bold text-maroon-900">
              <MapPin className="h-5 w-5 text-gold-600" />
              <span>2. Reception Date, .ICS Calendar &amp; Venue</span>
            </div>
            <button
              type="button"
              onClick={handleTestIcsDownload}
              className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/60 bg-[#FFFDF8] px-3.5 py-1.5 text-xs font-bold text-maroon-900 hover:bg-gold-100/70"
            >
              <CalendarPlus className="h-3.5 w-3.5 text-gold-600" /> Test .ICS Calendar File
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">Reception Headline</span>
              <input
                type="text"
                value={data.reception.headlineEn}
                onChange={(e) => updateReception({ headlineEn: e.target.value })}
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">
                ISO Date-Time (Drives Calendar, Countdown &amp; .ICS)
              </span>
              <input
                type="text"
                value={data.reception.isoDateTime}
                onChange={(e) => updateReception({ isoDateTime: e.target.value })}
                placeholder="2027-02-14T19:30:00+05:30"
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 font-mono text-xs text-maroon-950"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">Date Display Text</span>
              <input
                type="text"
                value={data.reception.dateDisplayEn}
                onChange={(e) => updateReception({ dateDisplayEn: e.target.value })}
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">Time Display Text</span>
              <input
                type="text"
                value={data.reception.timeDisplayEn}
                onChange={(e) => updateReception({ timeDisplayEn: e.target.value })}
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">Venue Name</span>
              <input
                type="text"
                value={data.reception.venueNameEn}
                onChange={(e) => updateReception({ venueNameEn: e.target.value })}
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">Google Maps URL</span>
              <input
                type="text"
                value={data.reception.mapUrl}
                onChange={(e) => updateReception({ mapUrl: e.target.value })}
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>

            <label className="space-y-1 text-xs md:col-span-2">
              <span className="font-semibold text-maroon-800">Full Venue Address</span>
              <input
                type="text"
                value={data.reception.venueAddressEn}
                onChange={(e) => updateReception({ venueAddressEn: e.target.value })}
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">Attire / Dress Code</span>
              <input
                type="text"
                value={data.reception.dressCodeEn}
                onChange={(e) => updateReception({ dressCodeEn: e.target.value })}
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">Hosts Line (Comma separated)</span>
              <input
                type="text"
                value={data.reception.hostsEn.join(', ')}
                onChange={(e) =>
                  updateReception({
                    hostsEn: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>

            <label className="space-y-1 text-xs md:col-span-2">
              <span className="font-semibold text-maroon-800">Dining &amp; Hospitality Note</span>
              <input
                type="text"
                value={data.reception.diningNoteEn}
                onChange={(e) => updateReception({ diningNoteEn: e.target.value })}
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2 text-sm text-maroon-950"
              />
            </label>
          </div>

          {/* RSVP Contacts */}
          <div className="mt-5 space-y-2 border-t border-gold-500/25 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-maroon-800">
                RSVP Contact Numbers
              </span>
              <button
                type="button"
                onClick={() =>
                  updateReception({
                    rsvpContactsEn: [
                      ...data.reception.rsvpContactsEn,
                      { name: 'Family Member', relation: 'Host', phone: '+91 98250 00000' },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-full bg-maroon-800 px-3 py-1 text-[11px] font-bold text-gold-100"
              >
                <Plus className="h-3 w-3" /> Add Contact
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {data.reception.rsvpContactsEn.map((c, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center gap-2 rounded-2xl border border-gold-500/30 bg-[#FFFDF8] p-3"
                >
                  <input
                    type="text"
                    value={c.name}
                    placeholder="Name"
                    onChange={(e) => {
                      const next = [...data.reception.rsvpContactsEn];
                      next[idx] = { ...c, name: e.target.value };
                      updateReception({ rsvpContactsEn: next });
                    }}
                    className="flex-1 rounded-lg border border-gold-500/30 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={c.relation}
                    placeholder="Relation"
                    onChange={(e) => {
                      const next = [...data.reception.rsvpContactsEn];
                      next[idx] = { ...c, relation: e.target.value };
                      updateReception({ rsvpContactsEn: next });
                    }}
                    className="w-28 rounded-lg border border-gold-500/30 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={c.phone}
                    placeholder="Phone"
                    onChange={(e) => {
                      const next = [...data.reception.rsvpContactsEn];
                      next[idx] = { ...c, phone: e.target.value };
                      updateReception({ rsvpContactsEn: next });
                    }}
                    className="w-36 rounded-lg border border-gold-500/30 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateReception({
                        rsvpContactsEn: data.reception.rsvpContactsEn.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Pre-Wedding Photos */}
        <section className="rounded-3xl border border-gold-500/45 bg-white/92 p-6 shadow-lg">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display text-xl font-bold text-maroon-900">
              <ImageIcon className="h-5 w-5 text-gold-600" />
              <span>3. Pre-Wedding Photos ({data.preweddingPhotos.length})</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSyncImagesFromGitHubFolder}
                className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/60 bg-[#FFFDF8] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-maroon-900 shadow-sm hover:bg-gold-100/70"
              >
                <CloudDownload className="h-3.5 w-3.5 text-gold-600" /> Sync from GitHub Folder
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-maroon-800 px-4 py-2 text-xs font-bold uppercase tracking-wider text-gold-100 shadow hover:bg-maroon-700">
                <Upload className="h-3.5 w-3.5 text-gold-300" /> Upload New Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePhotoUpload(e)}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="mb-3 rounded-xl border border-gold-500/30 bg-[#FFFDF8] px-3.5 py-2 text-xs text-maroon-800/85">
            Photo <strong className="text-maroon-900">#1</strong> is displayed as the main Hero
            portrait, and all remaining unique photos are shown one-by-one in the scroll &amp; swipe
            Pre-Wedding Gallery below (no photo is ever repeated on the page).
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.preweddingPhotos.map((photo, idx) => (
              <div
                key={photo.id}
                className="space-y-2.5 rounded-2xl border border-gold-500/35 bg-[#FFFDF8] p-4 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={photo.url}
                    alt={photo.title}
                    className="h-16 w-16 shrink-0 rounded-xl border border-gold-500/50 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold text-maroon-900">
                      #{idx + 1} {photo.title}
                    </div>
                    <label className="mt-1 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-maroon-700 underline">
                      <Upload className="h-3 w-3" /> Replace Photo File
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoUpload(e, photo.id)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => reorderPhoto(photo.id, 'up')}
                      className="rounded-lg p-1.5 text-maroon-700 hover:bg-gold-100"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => reorderPhoto(photo.id, 'down')}
                      className="rounded-lg p-1.5 text-maroon-700 hover:bg-gold-100"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePhoto(photo.id)}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={photo.title}
                  onChange={(e) => updatePhoto(photo.id, { title: e.target.value })}
                  placeholder="Photo Title"
                  className="w-full rounded-lg border border-gold-500/30 bg-white px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={photo.caption}
                  onChange={(e) => updatePhoto(photo.id, { caption: e.target.value })}
                  placeholder="Caption"
                  className="w-full rounded-lg border border-gold-500/30 bg-white px-3 py-1.5 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={photo.location}
                    onChange={(e) => updatePhoto(photo.id, { location: e.target.value })}
                    placeholder="Location"
                    className="w-full rounded-lg border border-gold-500/30 bg-white px-3 py-1.5 text-xs"
                  />
                  <select
                    value={photo.frameStyle}
                    onChange={(e) =>
                      updatePhoto(photo.id, {
                        frameStyle: e.target.value as PreweddingPhoto['frameStyle'],
                      })
                    }
                    className="w-full rounded-lg border border-gold-500/30 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="arch">Rajwadi Arch</option>
                    <option value="keepsake">Royal Keepsake</option>
                    <option value="oval">Royal Medallion (Oval)</option>
                    <option value="panoramic">Twilight Panorama</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Dynamic Sections & Reception Evening Flow */}
        <section className="rounded-3xl border border-gold-500/45 bg-white/92 p-6 shadow-lg">
          <div className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-maroon-900">
            <LayoutGrid className="h-5 w-5 text-gold-600" />
            <span>4. Dynamic Sections &amp; Evening Schedule</span>
          </div>

          <div className="mb-6">
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-maroon-800">
              Show / Hide Sections on Reception Site:
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-6">
              {(
                [
                  { key: 'showCouple', label: 'The Couple' },
                  { key: 'showDateReveal', label: 'Save The Date & Countdown' },
                  { key: 'showGallery', label: 'Pre-Wedding Photos' },
                  { key: 'showEvening', label: 'Evening Flow' },
                  { key: 'showVenue', label: 'Venue & Map' },
                  { key: 'showRsvp', label: 'RSVP & Wishes' },
                ] as Array<{ key: keyof ReceptionSectionsConfig; label: string }>
              ).map((sec) => (
                <label
                  key={sec.key}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-gold-500/35 bg-[#FFFDF8] px-3 py-2 text-xs font-semibold text-maroon-900"
                >
                  <input
                    type="checkbox"
                    checked={data.sections[sec.key]}
                    onChange={(e) => updateSections({ [sec.key]: e.target.checked })}
                    className="accent-maroon-800"
                  />
                  <span>{sec.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-gold-500/25 pt-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-maroon-800">
                <Clock className="h-3.5 w-3.5 text-gold-600" /> Reception Evening Flow Cards (
                {data.eveningHighlights.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  addEveningItem({
                    id: `eve-${Date.now()}`,
                    time: '9:30 PM',
                    title: 'New Reception Highlight',
                    description: 'Describe this evening moment for your guests.',
                    icon: 'sparkles',
                  })
                }
                className="inline-flex items-center gap-1 rounded-full bg-maroon-800 px-3 py-1 text-[11px] font-bold text-gold-100"
              >
                <Plus className="h-3 w-3" /> Add Highlight
              </button>
            </div>

            {data.eveningHighlights.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gold-500/45 bg-[#FFFDF8] p-4 text-center text-xs text-maroon-700/80">
                No evening flow cards configured (`eveningHighlights` is empty). The Evening Flow
                section is automatically hidden on the invitation until at least one card is added.
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {data.eveningHighlights.map((item) => (
                <div
                  key={item.id}
                  className="space-y-2 rounded-2xl border border-gold-500/35 bg-[#FFFDF8] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={item.icon}
                      onChange={(e) =>
                        updateEveningItem(item.id, {
                          icon: e.target.value as EveningHighlight['icon'],
                        })
                      }
                      className="rounded-lg border border-gold-500/30 bg-white px-2 py-1 text-[11px]"
                    >
                      <option value="music">Music / Shehnai</option>
                      <option value="crown">Grand Entry / Crown</option>
                      <option value="utensils">Dinner / Feast</option>
                      <option value="sparkles">Sparkles / Celebration</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => deleteEveningItem(item.id)}
                      className="rounded p-1 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={item.time}
                    onChange={(e) => updateEveningItem(item.id, { time: e.target.value })}
                    placeholder="Time"
                    className="w-full rounded-lg border border-gold-500/30 bg-white px-2.5 py-1.5 text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => updateEveningItem(item.id, { title: e.target.value })}
                    placeholder="Card Title"
                    className="w-full rounded-lg border border-gold-500/30 bg-white px-2.5 py-1.5 text-xs font-bold"
                  />
                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) => updateEveningItem(item.id, { description: e.target.value })}
                    placeholder="Description"
                    className="w-full rounded-lg border border-gold-500/30 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Save JSON / Publish Directly to GitHub Pages */}
        <section className="rounded-3xl border-2 border-gold-500/60 bg-gradient-to-br from-white via-[#FFF9EE] to-[#FBF0DA] p-6 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 font-display text-xl font-bold text-maroon-900">
                <FileJson className="h-5 w-5 text-gold-600" />
                <span>5. Save &amp; Publish `reception-data.json`</span>
              </div>
              <p className="mt-1 text-xs text-maroon-800/80">
                In local dev (`npm run dev`), <strong>Save to JSON</strong> writes{' '}
                <code>public/reception-data.json</code> on disk automatically. On live GitHub Pages,
                publish directly with a GitHub Token or download <code>reception-data.json</code>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSaveToJson}
                className="inline-flex items-center gap-1.5 rounded-full bg-maroon-800 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-gold-100 shadow hover:bg-maroon-700"
              >
                <Save className="h-3.5 w-3.5 text-gold-300" /> Save to JSON
              </button>
              <button
                type="button"
                onClick={handleDownloadJsonFile}
                className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/60 bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-maroon-900 hover:bg-gold-100/70"
              >
                <Download className="h-3.5 w-3.5 text-gold-600" /> Download JSON
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold-500/60 bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-maroon-900 hover:bg-gold-100/70">
                <Upload className="h-3.5 w-3.5 text-gold-600" /> Import JSON
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImportJsonFile}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Direct GitHub Commit Option */}
          <div className="mt-5 rounded-2xl border border-gold-500/35 bg-white/85 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-maroon-900">
              <CloudUpload className="h-4 w-4 text-gold-600" />
              <span>Direct Publish to GitHub Repo (Optional — Live Cloud Update)</span>
            </div>
            <p className="mt-1 text-[11px] text-maroon-800/75">
              Enter a GitHub Fine-Grained Personal Access Token with{' '}
              <strong>Contents: Read &amp; Write</strong> on this repo to commit{' '}
              <code>public/reception-data.json</code> directly from the browser (your token is never
              saved).
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-4">
              <input
                type="text"
                value={githubOwner}
                onChange={(e) => setGithubOwner(e.target.value)}
                placeholder="Owner (whonavdip)"
                className="rounded-xl border border-gold-500/35 bg-[#FFFDF8] px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={githubRepo}
                onChange={(e) => setGithubRepo(e.target.value)}
                placeholder="Repo (Wedding-Inviation)"
                className="rounded-xl border border-gold-500/35 bg-[#FFFDF8] px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={githubBranch}
                onChange={(e) => setGithubBranch(e.target.value)}
                placeholder="Branch (main)"
                className="rounded-xl border border-gold-500/35 bg-[#FFFDF8] px-3 py-2 text-xs"
              />
              <input
                type="password"
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                placeholder="GitHub PAT (github_pat_...)"
                className="rounded-xl border border-gold-500/35 bg-[#FFFDF8] px-3 py-2 text-xs"
              />
            </div>
            <button
              type="button"
              disabled={publishing}
              onClick={handlePublishToGitHub}
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-maroon-800 to-maroon-700 px-5 py-2 text-xs font-bold uppercase tracking-wider text-gold-100 shadow transition hover:brightness-110 disabled:opacity-60"
            >
              <CloudUpload className="h-3.5 w-3.5 text-gold-300" />
              {publishing ? 'Publishing to GitHub...' : 'Publish JSON Directly to GitHub'}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
