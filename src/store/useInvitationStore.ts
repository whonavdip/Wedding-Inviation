import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getGitHubContentsApiUrl,
  getGitHubRawUrl,
  GITHUB_SOURCE,
} from '../config/githubSource';
import { DEFAULT_INVITATION_DATA } from '../data/defaultInvitation';
import type {
  CoupleInfo,
  EveningHighlight,
  InvitationData,
  KankotriBlock,
  KankotriPage,
  PaperFormat,
  PreweddingPhoto,
  ReceptionDetails,
  ReceptionJsonBundle,
  ReceptionSectionsConfig,
  RsvpSubmission,
  TriviaQuestion,
  WeddingEvent,
} from '../types/invitation';

const STORAGE_KEY = 'gujarati_kankotri_invitation_v1';
const REMOTE_HASH_KEY = 'gujarati_kankotri_remote_hash_v1';
const CHANNEL_NAME = 'gujarati_kankotri_sync_channel';

function hashText(str: string): string {
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = (h * 33) ^ str.charCodeAt(i);
  }
  return (h >>> 0).toString(36);
}

async function fetchLiveReceptionJsonText(): Promise<string | null> {
  const isLocal =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  const urls: Array<{ url: string; headers?: Record<string, string> }> = isLocal
    ? [
        { url: `/reception-data.json?v=${Date.now()}` },
        {
          url: `${getGitHubContentsApiUrl(GITHUB_SOURCE.dataPath)}&t=${Date.now()}`,
          headers: { Accept: 'application/vnd.github.raw+json' },
        },
        { url: `${getGitHubRawUrl(GITHUB_SOURCE.dataPath)}?v=${Date.now()}` },
      ]
    : [
        {
          url: `${getGitHubContentsApiUrl(GITHUB_SOURCE.dataPath)}&t=${Date.now()}`,
          headers: { Accept: 'application/vnd.github.raw+json' },
        },
        { url: `${getGitHubRawUrl(GITHUB_SOURCE.dataPath)}?v=${Date.now()}` },
        { url: `/reception-data.json?v=${Date.now()}` },
      ];

  for (const candidate of urls) {
    try {
      const res = await fetch(candidate.url, {
        cache: 'no-store',
        headers: candidate.headers,
      });
      if (res.ok) {
        const text = await res.text();
        if (text.trim().startsWith('{')) return text;
      }
    } catch {
      // Try next fallback source
    }
  }
  return null;
}

interface InvitationContextValue {
  data: InvitationData;
  setPaperFormat: (format: PaperFormat) => void;
  updateCouple: (patch: Partial<CoupleInfo>) => void;
  updateReception: (patch: Partial<ReceptionDetails>) => void;
  updateSections: (patch: Partial<ReceptionSectionsConfig>) => void;
  addEveningItem: (item: EveningHighlight) => void;
  updateEveningItem: (id: string, patch: Partial<EveningHighlight>) => void;
  deleteEveningItem: (id: string) => void;
  updateTriviaQuestions: (questions: TriviaQuestion[]) => void;
  addEvent: (event: WeddingEvent) => void;
  updateEvent: (id: string, patch: Partial<WeddingEvent>) => void;
  deleteEvent: (id: string) => void;
  reorderEvent: (id: string, direction: 'up' | 'down') => void;
  addPhoto: (photo: PreweddingPhoto) => void;
  updatePhoto: (id: string, patch: Partial<PreweddingPhoto>) => void;
  deletePhoto: (id: string) => void;
  reorderPhoto: (id: string, direction: 'up' | 'down') => void;
  addPage: (page: KankotriPage) => void;
  duplicatePage: (pageId: string) => void;
  updatePage: (pageId: string, patch: Partial<KankotriPage>) => void;
  deletePage: (pageId: string) => void;
  reorderPage: (pageId: string, direction: 'up' | 'down') => void;
  addBlock: (pageId: string, block: KankotriBlock) => void;
  updateBlock: (pageId: string, blockId: string, patch: Partial<KankotriBlock>) => void;
  deleteBlock: (pageId: string, blockId: string) => void;
  duplicateBlock: (pageId: string, blockId: string) => void;
  bringBlockLayer: (pageId: string, blockId: string, direction: 'front' | 'back') => void;
  syncMasterToKankotriPages: () => void;
  applyReceptionBundle: (bundle: ReceptionJsonBundle) => void;
  buildReceptionJsonPayload: () => ReceptionJsonBundle;
  syncFromGitHubRestApi: () => Promise<{ ok: boolean; error?: string }>;
  addRsvp: (rsvp: Omit<RsvpSubmission, 'id' | 'createdAt'>) => void;
  exportJson: () => string;
  importJson: (raw: string) => { ok: boolean; error?: string };
  resetAll: () => void;
}

const InvitationContext = createContext<InvitationContextValue | null>(null);

function loadInitialData(): InvitationData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_INVITATION_DATA;
    const parsed = JSON.parse(raw) as InvitationData;
    if (!parsed || !Array.isArray(parsed.pages) || !parsed.couple) {
      return DEFAULT_INVITATION_DATA;
    }
    return {
      ...DEFAULT_INVITATION_DATA,
      ...parsed,
      couple: { ...DEFAULT_INVITATION_DATA.couple, ...parsed.couple },
      reception: { ...DEFAULT_INVITATION_DATA.reception, ...parsed.reception },
      preweddingPhotos:
        Array.isArray(parsed.preweddingPhotos) && parsed.preweddingPhotos.length > 0
          ? parsed.preweddingPhotos
          : DEFAULT_INVITATION_DATA.preweddingPhotos,
      eveningHighlights:
        Array.isArray(parsed.eveningHighlights) && parsed.eveningHighlights.length > 0
          ? parsed.eveningHighlights
          : DEFAULT_INVITATION_DATA.eveningHighlights,
      sections: { ...DEFAULT_INVITATION_DATA.sections, ...(parsed.sections || {}) },
      triviaQuestions:
        Array.isArray(parsed.triviaQuestions) && parsed.triviaQuestions.length > 0
          ? parsed.triviaQuestions
          : DEFAULT_INVITATION_DATA.triviaQuestions,
    };
  } catch {
    return DEFAULT_INVITATION_DATA;
  }
}

export const InvitationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<InvitationData>(loadInitialData);

  const persistAndBroadcast = useCallback((next: InvitationData) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel(CHANNEL_NAME);
        ch.postMessage(next);
        ch.close();
      }
    } catch {
      // Ignore storage quota errors safely
    }
  }, []);

  const commit = useCallback(
    (updater: (prev: InvitationData) => InvitationData, customUpdatedAt?: string) => {
      setData((prev) => {
        const updated = updater(prev);
        const next: InvitationData = {
          ...updated,
          updatedAt: customUpdatedAt ?? new Date().toISOString(),
        };
        persistAndBroadcast(next);
        return next;
      });
    },
    [persistAndBroadcast],
  );

  // Fetch live reception-data.json via GitHub REST API (or local dev JSON) on startup
  useEffect(() => {
    let active = true;
    fetchLiveReceptionJsonText()
      .then((rawText) => {
        if (!active || !rawText) return;
        const remoteHash = hashText(rawText);
        let prevHash = '';
        try {
          prevHash = localStorage.getItem(REMOTE_HASH_KEY) || '';
        } catch {
          // ignore
        }

        const sanitized = rawText.replace(/^\s*\/\/.*$/gm, '');
        const remote = JSON.parse(sanitized) as ReceptionJsonBundle | null;
        if (!remote || !remote.couple || !remote.reception) return;

        if (prevHash && prevHash === remoteHash) {
          return;
        }

        try {
          localStorage.setItem(REMOTE_HASH_KEY, remoteHash);
        } catch {
          // ignore
        }

        setData((prev) => {
          const next: InvitationData = {
            ...prev,
            updatedAt: remote.updatedAt || new Date().toISOString(),
            couple: { ...prev.couple, ...remote.couple },
            reception: { ...prev.reception, ...remote.reception },
            preweddingPhotos:
              Array.isArray(remote.preweddingPhotos) && remote.preweddingPhotos.length > 0
                ? remote.preweddingPhotos
                : prev.preweddingPhotos,
            eveningHighlights:
              Array.isArray(remote.eveningHighlights) && remote.eveningHighlights.length > 0
                ? remote.eveningHighlights
                : prev.eveningHighlights,
            sections: remote.sections
              ? { ...prev.sections, ...remote.sections }
              : prev.sections,
            triviaQuestions:
              Array.isArray(remote.triviaQuestions) && remote.triviaQuestions.length > 0
                ? remote.triviaQuestions
                : prev.triviaQuestions,
          };
          persistAndBroadcast(next);
          return next;
        });
      })
      .catch(() => {
        // Offline / fallback cleanly to defaultInvitation.ts
      });
    return () => {
      active = false;
    };
  }, [persistAndBroadcast]);

  // Sync updates from other browser tabs (/kankotri-studio <-> /reception)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setData(JSON.parse(e.newValue) as InvitationData);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (ev) => {
        if (ev.data) setData(ev.data as InvitationData);
      };
    }

    return () => {
      window.removeEventListener('storage', onStorage);
      channel?.close();
    };
  }, []);

  const setPaperFormat = useCallback(
    (paperFormat: PaperFormat) => commit((prev) => ({ ...prev, paperFormat })),
    [commit],
  );

  const updateCouple = useCallback(
    (patch: Partial<CoupleInfo>) =>
      commit((prev) => ({ ...prev, couple: { ...prev.couple, ...patch } })),
    [commit],
  );

  const updateReception = useCallback(
    (patch: Partial<ReceptionDetails>) =>
      commit((prev) => ({ ...prev, reception: { ...prev.reception, ...patch } })),
    [commit],
  );

  const addEvent = useCallback(
    (event: WeddingEvent) => commit((prev) => ({ ...prev, events: [...prev.events, event] })),
    [commit],
  );

  const updateEvent = useCallback(
    (id: string, patch: Partial<WeddingEvent>) =>
      commit((prev) => ({
        ...prev,
        events: prev.events.map((ev) => (ev.id === id ? { ...ev, ...patch } : ev)),
      })),
    [commit],
  );

  const deleteEvent = useCallback(
    (id: string) =>
      commit((prev) => ({ ...prev, events: prev.events.filter((ev) => ev.id !== id) })),
    [commit],
  );

  const reorderEvent = useCallback(
    (id: string, direction: 'up' | 'down') =>
      commit((prev) => {
        const idx = prev.events.findIndex((e) => e.id === id);
        if (idx === -1) return prev;
        const target = direction === 'up' ? idx - 1 : idx + 1;
        if (target < 0 || target >= prev.events.length) return prev;
        const copy = [...prev.events];
        [copy[idx], copy[target]] = [copy[target], copy[idx]];
        return { ...prev, events: copy };
      }),
    [commit],
  );

  const addPage = useCallback(
    (page: KankotriPage) => commit((prev) => ({ ...prev, pages: [...prev.pages, page] })),
    [commit],
  );

  const duplicatePage = useCallback(
    (pageId: string) =>
      commit((prev) => {
        const idx = prev.pages.findIndex((p) => p.id === pageId);
        if (idx === -1) return prev;
        const source = prev.pages[idx];
        const cloned: KankotriPage = {
          ...source,
          id: `page-${Date.now()}`,
          title: `${source.title} (નકલ)`,
          blocks: source.blocks.map((b, i) => ({
            ...b,
            id: `blk-${Date.now()}-${i}`,
            style: { ...b.style },
          })),
        };
        const pages = [...prev.pages];
        pages.splice(idx + 1, 0, cloned);
        return { ...prev, pages };
      }),
    [commit],
  );

  const updatePage = useCallback(
    (pageId: string, patch: Partial<KankotriPage>) =>
      commit((prev) => ({
        ...prev,
        pages: prev.pages.map((p) => (p.id === pageId ? { ...p, ...patch } : p)),
      })),
    [commit],
  );

  const deletePage = useCallback(
    (pageId: string) =>
      commit((prev) => {
        if (prev.pages.length <= 1) return prev;
        return { ...prev, pages: prev.pages.filter((p) => p.id !== pageId) };
      }),
    [commit],
  );

  const reorderPage = useCallback(
    (pageId: string, direction: 'up' | 'down') =>
      commit((prev) => {
        const idx = prev.pages.findIndex((p) => p.id === pageId);
        if (idx === -1) return prev;
        const target = direction === 'up' ? idx - 1 : idx + 1;
        if (target < 0 || target >= prev.pages.length) return prev;
        const copy = [...prev.pages];
        [copy[idx], copy[target]] = [copy[target], copy[idx]];
        return { ...prev, pages: copy };
      }),
    [commit],
  );

  const addBlock = useCallback(
    (pageId: string, block: KankotriBlock) =>
      commit((prev) => ({
        ...prev,
        pages: prev.pages.map((p) =>
          p.id === pageId ? { ...p, blocks: [...p.blocks, block] } : p,
        ),
      })),
    [commit],
  );

  const updateBlock = useCallback(
    (pageId: string, blockId: string, patch: Partial<KankotriBlock>) =>
      commit((prev) => ({
        ...prev,
        pages: prev.pages.map((p) =>
          p.id === pageId
            ? {
                ...p,
                blocks: p.blocks.map((b) =>
                  b.id === blockId
                    ? { ...b, ...patch, style: patch.style ? { ...b.style, ...patch.style } : b.style }
                    : b,
                ),
              }
            : p,
        ),
      })),
    [commit],
  );

  const deleteBlock = useCallback(
    (pageId: string, blockId: string) =>
      commit((prev) => ({
        ...prev,
        pages: prev.pages.map((p) =>
          p.id === pageId ? { ...p, blocks: p.blocks.filter((b) => b.id !== blockId) } : p,
        ),
      })),
    [commit],
  );

  const duplicateBlock = useCallback(
    (pageId: string, blockId: string) =>
      commit((prev) => ({
        ...prev,
        pages: prev.pages.map((p) => {
          if (p.id !== pageId) return p;
          const orig = p.blocks.find((b) => b.id === blockId);
          if (!orig) return p;
          const copy: KankotriBlock = {
            ...orig,
            id: `blk-${Date.now()}`,
            label: `${orig.label} (Copy)`,
            x: Math.min(82, orig.x + 3),
            y: Math.min(85, orig.y + 4),
            zIndex: Math.max(...p.blocks.map((b) => b.zIndex), 1) + 1,
            style: { ...orig.style },
          };
          return { ...p, blocks: [...p.blocks, copy] };
        }),
      })),
    [commit],
  );

  const bringBlockLayer = useCallback(
    (pageId: string, blockId: string, direction: 'front' | 'back') =>
      commit((prev) => ({
        ...prev,
        pages: prev.pages.map((p) => {
          if (p.id !== pageId) return p;
          const zValues = p.blocks.map((b) => b.zIndex);
          const maxZ = Math.max(...zValues, 1);
          const minZ = Math.min(...zValues, 1);
          return {
            ...p,
            blocks: p.blocks.map((b) =>
              b.id === blockId
                ? { ...b, zIndex: direction === 'front' ? maxZ + 1 : Math.max(1, minZ - 1) }
                : b,
            ),
          };
        }),
      })),
    [commit],
  );

  const syncMasterToKankotriPages = useCallback(() => {
    commit((prev) => {
      const { couple, reception } = prev;
      const receptionEvt = prev.events.find((e) => e.isReception);
      const updatedPages = prev.pages.map((page) => ({
        ...page,
        blocks: page.blocks.map((b) => {
          if (b.type === 'couple') {
            return {
              ...b,
              groomLine: `${couple.groomPrefixGu} ${couple.groomNameGu}`,
              brideLine: `${couple.bridePrefixGu} ${couple.brideNameGu}`,
              groomParentsLine: b.groomParentsLine !== '' ? couple.groomParentsGu : '',
              brideParentsLine: b.brideParentsLine !== '' ? couple.brideParentsGu : '',
            };
          }
          if (b.type === 'venue' && receptionEvt) {
            return {
              ...b,
              venueName: receptionEvt.venueGu || b.venueName,
              venueDateTime: `${receptionEvt.dateGu} • ${receptionEvt.timeGu}`,
              venueNote: `પ્રેમપૂર્વક આવકાર: ${reception.hostsEn.join(', ')}`,
            };
          }
          return b;
        }),
      }));
      return { ...prev, pages: updatedPages };
    });
  }, [commit]);

  const addPhoto = useCallback(
    (photo: PreweddingPhoto) =>
      commit((prev) => ({ ...prev, preweddingPhotos: [...prev.preweddingPhotos, photo] })),
    [commit],
  );

  const updatePhoto = useCallback(
    (id: string, patch: Partial<PreweddingPhoto>) =>
      commit((prev) => ({
        ...prev,
        preweddingPhotos: prev.preweddingPhotos.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      })),
    [commit],
  );

  const deletePhoto = useCallback(
    (id: string) =>
      commit((prev) => ({
        ...prev,
        preweddingPhotos: prev.preweddingPhotos.filter((p) => p.id !== id),
      })),
    [commit],
  );

  const reorderPhoto = useCallback(
    (id: string, direction: 'up' | 'down') =>
      commit((prev) => {
        const idx = prev.preweddingPhotos.findIndex((p) => p.id === id);
        if (idx === -1) return prev;
        const target = direction === 'up' ? idx - 1 : idx + 1;
        if (target < 0 || target >= prev.preweddingPhotos.length) return prev;
        const copy = [...prev.preweddingPhotos];
        [copy[idx], copy[target]] = [copy[target], copy[idx]];
        return { ...prev, preweddingPhotos: copy };
      }),
    [commit],
  );

  const updateSections = useCallback(
    (patch: Partial<ReceptionSectionsConfig>) =>
      commit((prev) => ({ ...prev, sections: { ...prev.sections, ...patch } })),
    [commit],
  );

  const addEveningItem = useCallback(
    (item: EveningHighlight) =>
      commit((prev) => ({ ...prev, eveningHighlights: [...prev.eveningHighlights, item] })),
    [commit],
  );

  const updateEveningItem = useCallback(
    (id: string, patch: Partial<EveningHighlight>) =>
      commit((prev) => ({
        ...prev,
        eveningHighlights: prev.eveningHighlights.map((it) =>
          it.id === id ? { ...it, ...patch } : it,
        ),
      })),
    [commit],
  );

  const deleteEveningItem = useCallback(
    (id: string) =>
      commit((prev) => ({
        ...prev,
        eveningHighlights: prev.eveningHighlights.filter((it) => it.id !== id),
      })),
    [commit],
  );

  const updateTriviaQuestions = useCallback(
    (triviaQuestions: TriviaQuestion[]) =>
      commit((prev) => ({ ...prev, triviaQuestions })),
    [commit],
  );

  const applyReceptionBundle = useCallback(
    (bundle: ReceptionJsonBundle) => {
      commit(
        (prev) => ({
          ...prev,
          couple: { ...prev.couple, ...bundle.couple },
          reception: { ...prev.reception, ...bundle.reception },
          preweddingPhotos:
            Array.isArray(bundle.preweddingPhotos) && bundle.preweddingPhotos.length > 0
              ? bundle.preweddingPhotos
              : prev.preweddingPhotos,
          eveningHighlights:
            Array.isArray(bundle.eveningHighlights) && bundle.eveningHighlights.length > 0
              ? bundle.eveningHighlights
              : prev.eveningHighlights,
          sections: bundle.sections ? { ...prev.sections, ...bundle.sections } : prev.sections,
          triviaQuestions:
            Array.isArray(bundle.triviaQuestions) && bundle.triviaQuestions.length > 0
              ? bundle.triviaQuestions
              : prev.triviaQuestions,
        }),
        bundle.updatedAt || new Date().toISOString(),
      );
    },
    [commit],
  );

  const buildReceptionJsonPayload = useCallback(
    (): ReceptionJsonBundle => ({
      updatedAt: new Date().toISOString(),
      couple: data.couple,
      reception: data.reception,
      preweddingPhotos: data.preweddingPhotos,
      eveningHighlights: data.eveningHighlights,
      sections: data.sections,
      triviaQuestions: data.triviaQuestions,
    }),
    [
      data.couple,
      data.reception,
      data.preweddingPhotos,
      data.eveningHighlights,
      data.sections,
      data.triviaQuestions,
    ],
  );

  const syncFromGitHubRestApi = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch(
        `${getGitHubContentsApiUrl(GITHUB_SOURCE.dataPath)}&t=${Date.now()}`,
        {
          cache: 'no-store',
          headers: { Accept: 'application/vnd.github.raw+json' },
        },
      );
      if (!res.ok) {
        return { ok: false, error: `GitHub API returned ${res.status}` };
      }
      const rawText = await res.text();
      const sanitized = rawText.replace(/^\s*\/\/.*$/gm, '');
      const remote = JSON.parse(sanitized) as ReceptionJsonBundle;
      if (!remote.couple || !remote.reception) {
        return { ok: false, error: 'Invalid reception-data.json structure from GitHub.' };
      }
      try {
        localStorage.setItem(REMOTE_HASH_KEY, hashText(rawText));
      } catch {
        // ignore
      }
      applyReceptionBundle(remote);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'GitHub fetch failed' };
    }
  }, [applyReceptionBundle]);

  const addRsvp = useCallback(
    (rsvp: Omit<RsvpSubmission, 'id' | 'createdAt'>) =>
      commit((prev) => ({
        ...prev,
        rsvps: [
          {
            ...rsvp,
            id: `rsvp-${Date.now()}`,
            createdAt: new Date().toISOString(),
          },
          ...prev.rsvps,
        ],
      })),
    [commit],
  );

  const exportJson = useCallback(() => JSON.stringify(data, null, 2), [data]);

  const importJson = useCallback(
    (raw: string) => {
      try {
        const parsed = JSON.parse(raw) as InvitationData;
        if (!parsed || !Array.isArray(parsed.pages) || !parsed.couple) {
          return { ok: false, error: 'Invalid Kankotri JSON structure.' };
        }
        commit(() => ({
          ...DEFAULT_INVITATION_DATA,
          ...parsed,
        }));
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Failed to parse JSON' };
      }
    },
    [commit],
  );

  const resetAll = useCallback(() => {
    commit(() => DEFAULT_INVITATION_DATA);
  }, [commit]);

  return React.createElement(
    InvitationContext.Provider,
    {
      value: {
        data,
        setPaperFormat,
        updateCouple,
        updateReception,
        updateSections,
        addEveningItem,
        updateEveningItem,
        deleteEveningItem,
        updateTriviaQuestions,
        addEvent,
        updateEvent,
        deleteEvent,
        reorderEvent,
        addPhoto,
        updatePhoto,
        deletePhoto,
        reorderPhoto,
        addPage,
        duplicatePage,
        updatePage,
        deletePage,
        reorderPage,
        addBlock,
        updateBlock,
        deleteBlock,
        duplicateBlock,
        bringBlockLayer,
        syncMasterToKankotriPages,
        applyReceptionBundle,
        buildReceptionJsonPayload,
        syncFromGitHubRestApi,
        addRsvp,
        exportJson,
        importJson,
        resetAll,
      },
    },
    children,
  );
};

export function useInvitationStore(): InvitationContextValue {
  const ctx = useContext(InvitationContext);
  if (!ctx) throw new Error('useInvitationStore must be used inside InvitationProvider');
  return ctx;
}
