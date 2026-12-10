import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  FilePlus2,
  Heart,
  Image as ImageIcon,
  Layers,
  MapPin,
  Palette,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
  Type,
  Upload,
  Users,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { baseGujaratiStyle } from '../data/defaultInvitation';
import { useInvitationStore } from '../store/useInvitationStore';
import type {
  BlockType,
  BorderStyle,
  KankotriBlock,
  KankotriPage,
  PageBackground,
  PaperFormat,
} from '../types/invitation';
import { exportKankotriPdf } from '../utils/pdfExport';
import { BlockEditorPanel } from '../components/kankotri/BlockEditorPanel';
import {
  getPageBackgroundClasses,
  PAGE_COLOR_THEMES,
} from '../components/kankotri/GujaratiMotifs';
import { KankotriPageRenderer, PAPER_DIMENSIONS } from '../components/kankotri/KankotriPageRenderer';
import { MasterWeddingEditor } from '../components/kankotri/MasterWeddingEditor';

export const KankotriStudioPage: React.FC = () => {
  const {
    data,
    setPaperFormat,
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
    exportJson,
    importJson,
    resetAll,
  } = useInvitationStore();

  const [activePageId, setActivePageId] = useState<string>(data.pages[0]?.id || '');
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [rightTab, setRightTab] = useState<'element' | 'master'>('element');
  const [zoom, setZoom] = useState<number>(0.85);
  const [viewMode, setViewMode] = useState<'single' | 'spread-17x12'>('single');
  const [swapSpreadSides, setSwapSpreadSides] = useState<boolean>(false);
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const exportPageRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const exportSpreadRef = useRef<HTMLDivElement | null>(null);

  const activePage = data.pages.find((p) => p.id === activePageId) || data.pages[0];
  const insidePages = data.pages.filter((p) => p.id !== 'page-envelope-cover');
  const defaultLeftSpread = insidePages[1] || insidePages[0] || data.pages[0];
  const defaultRightSpread = insidePages[0] || data.pages[1] || data.pages[0];
  const spreadLeftPage = swapSpreadSides ? defaultRightSpread : defaultLeftSpread;
  const spreadRightPage = swapSpreadSides ? defaultLeftSpread : defaultRightSpread;
  const selectedBlock = activePage?.blocks.find((b) => b.id === selectedBlockId) || null;

  useEffect(() => {
    document.title = 'Gujarati Kankotri PDF Studio';
  }, []);

  const applyThemeToPage = (
    page: KankotriPage,
    nextBg: PageBackground,
    customBg?: string,
    customAccent?: string,
  ) => {
    const prevMeta = getPageBackgroundClasses(
      page.background,
      page.customBgColor,
      page.customAccentColor,
    );
    const nextMeta = getPageBackgroundClasses(
      nextBg,
      customBg ?? page.customBgColor,
      customAccent ?? page.customAccentColor,
    );

    const patch: Partial<KankotriPage> = {
      background: nextBg,
      ...(customBg !== undefined ? { customBgColor: customBg } : {}),
      ...(customAccent !== undefined ? { customAccentColor: customAccent } : {}),
    };

    // Smartly adapt dark/light text polarity if switching between dark and light backgrounds
    if (prevMeta.isDark !== nextMeta.isDark) {
      patch.blocks = page.blocks.map((blk) => ({
        ...blk,
        style: {
          ...blk.style,
          color: nextMeta.isDark ? '#F6E3A8' : '#3B0B14',
          backgroundColor:
            blk.style.backgroundColor !== 'transparent'
              ? nextMeta.isDark
                ? 'rgba(0, 0, 0, 0.28)'
                : 'rgba(255, 252, 244, 0.86)'
              : 'transparent',
        },
      }));
    }

    updatePage(page.id, patch);
  };

  const applyActiveThemeToAllPages = () => {
    if (!activePage) return;
    data.pages.forEach((p) => {
      applyThemeToPage(
        p,
        activePage.background,
        activePage.customBgColor,
        activePage.customAccentColor,
      );
    });
    notify('Applied color theme to all Kankotri pages!');
  };

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const handleAddNewPage = (preset: 'blank' | 'tahuko' | 'photo') => {
    const id = `page-${Date.now()}`;
    const num = data.pages.length + 1;
    let newPage: KankotriPage;

    if (preset === 'tahuko') {
      newPage = {
        id,
        title: `${num}. વિશેષ ટહુકો (Special Note)`,
        background: 'parchment',
        borderStyle: 'bandhani-corners',
        blocks: [
          {
            id: `blk-${Date.now()}-1`,
            type: 'motif',
            label: 'મંગળ કળશ',
            x: 34,
            y: 10,
            width: 32,
            zIndex: 2,
            motifKind: 'kalash-swastik',
            motifSize: 72,
            style: baseGujaratiStyle({ color: '#8A1C39' }),
          },
          {
            id: `blk-${Date.now()}-2`,
            type: 'text',
            label: 'વિશેષ નિમંત્રણ',
            x: 10,
            y: 30,
            width: 80,
            zIndex: 2,
            text: '॥ સ્નેહ નિમંત્રણ ॥',
            subText: 'અમારા આંગણે આવનાર આ પાવન પ્રસંગે આપશ્રીની ઉપસ્થિતિ અમારા ઉત્સાહમાં વધારો કરશે.',
            style: baseGujaratiStyle({ fontSize: 18, color: '#4A0E17', fontWeight: '700' }),
          },
        ],
      };
    } else if (preset === 'photo') {
      newPage = {
        id,
        title: `${num}. શુભ છબી / QR (Photo / QR)`,
        background: 'ivory',
        borderStyle: 'mandala-frame',
        blocks: [
          {
            id: `blk-${Date.now()}-1`,
            type: 'text',
            label: 'શીર્ષક',
            x: 15,
            y: 12,
            width: 70,
            zIndex: 2,
            text: 'શુભ સ્થળ નકશો / સ્મૃતિ છબી',
            style: baseGujaratiStyle({ fontSize: 20, color: '#6B111F', fontWeight: '700' }),
          },
          {
            id: `blk-${Date.now()}-2`,
            type: 'image',
            label: 'Uploaded Image / QR',
            x: 20,
            y: 28,
            width: 60,
            zIndex: 2,
            style: baseGujaratiStyle({ borderColor: '#D4AF37', padding: 12 }),
          },
        ],
      };
    } else {
      newPage = {
        id,
        title: `${num}. નવું પાનું (Custom Page)`,
        background: 'parchment',
        borderStyle: 'double-zari',
        blocks: [
          {
            id: `blk-${Date.now()}-1`,
            type: 'mantra',
            label: 'શ્રી ગણેશાય નમઃ',
            x: 15,
            y: 12,
            width: 70,
            zIndex: 2,
            text: '॥ શ્રી ગણેશાય નમઃ ॥',
            style: baseGujaratiStyle({ fontSize: 18, color: '#6B111F', fontWeight: '700' }),
          },
        ],
      };
    }

    addPage(newPage);
    setActivePageId(id);
    setSelectedBlockId(null);
    notify('Added new Kankotri page');
  };

  const handleAddBlock = (type: BlockType) => {
    if (!activePage) return;
    const isDarkPage = getPageBackgroundClasses(
      activePage.background,
      activePage.customBgColor,
      activePage.customAccentColor,
    ).isDark;
    const textColor = isDarkPage ? '#F6E3A8' : '#3B0B14';
    const maxZ = Math.max(...activePage.blocks.map((b) => b.zIndex), 1) + 1;
    const id = `blk-${Date.now()}`;

    let newBlock: KankotriBlock;

    switch (type) {
      case 'mantra':
        newBlock = {
          id,
          type,
          label: 'મંત્ર (Mantra)',
          x: 15,
          y: 10,
          width: 70,
          zIndex: maxZ,
          text: '॥ શ્રી ગણેશાય નમઃ ॥',
          subText: 'સર્વે ભવન્તુ સુખિનઃ',
          style: baseGujaratiStyle({ fontSize: 17, color: textColor, fontWeight: '700' }),
        };
        break;
      case 'motif':
        newBlock = {
          id,
          type,
          label: 'શુભ પ્રતીક (Motif)',
          x: 34,
          y: 28,
          width: 32,
          zIndex: maxZ,
          motifKind: 'kalash-swastik',
          motifSize: 72,
          style: baseGujaratiStyle({ color: isDarkPage ? '#E8B948' : '#8A1C39' }),
        };
        break;
      case 'couple':
        newBlock = {
          id,
          type,
          label: 'વર-કન્યા (Couple)',
          x: 10,
          y: 38,
          width: 80,
          zIndex: maxZ,
          groomLine: `${data.couple.groomPrefixGu} ${data.couple.groomNameGu}`,
          groomParentsLine: data.couple.groomParentsGu,
          connectorLine: 'સંગે',
          brideLine: `${data.couple.bridePrefixGu} ${data.couple.brideNameGu}`,
          brideParentsLine: data.couple.brideParentsGu,
          style: baseGujaratiStyle({ fontSize: 20, color: textColor, fontWeight: '700' }),
        };
        break;
      case 'events':
        newBlock = {
          id,
          type,
          label: 'માંગલિક પ્રસંગો (Events)',
          x: 8,
          y: 20,
          width: 84,
          zIndex: maxZ,
          eventsHeading: '॥ માંગલિક પ્રસંગો ॥',
          columns: 1,
          style: baseGujaratiStyle({
            fontSize: 13,
            color: textColor,
            backgroundColor: isDarkPage ? 'rgba(43,6,12,0.65)' : 'rgba(255,252,244,0.85)',
            borderColor: '#D4AF37',
            padding: 12,
          }),
        };
        break;
      case 'family':
        newBlock = {
          id,
          type,
          label: 'નિમંત્રક / ટહુકો',
          x: 10,
          y: 50,
          width: 80,
          zIndex: maxZ,
          familyHeading: '॥ નિમંત્રક અને ટહુકો ॥',
          familyGroups: [
            {
              id: `fg-${Date.now()}`,
              title: 'નિમંત્રક',
              lines: ['શ્રી ... તથા સમસ્ત પરિવાર', 'મો. +91 98250 00000'],
            },
          ],
          style: baseGujaratiStyle({
            fontSize: 13,
            color: textColor,
            borderColor: '#D4AF37',
            padding: 10,
          }),
        };
        break;
      case 'venue':
        newBlock = {
          id,
          type,
          label: 'શુભ સ્થળ (Venue)',
          x: 10,
          y: 62,
          width: 80,
          zIndex: maxZ,
          venueHeading: '॥ શુભ સ્થળ ॥',
          venueName: data.reception.venueNameEn.includes('Prahladsingh')
            ? 'પ્રહલાદસિંહ બુધ્ધસિંહ દાદા પાર્ટી પ્લોટ'
            : data.reception.venueNameEn,
          venueAddress: '૭, વિષ્ણુ નગર, શાસ્ત્રી નગર, અમદાવાદ - ૩૮૦૦૨૩',
          venueDateTime: 'તા. ૨૬/૧/૨૦૨૭, મંગળવાર • સાંજે ૮:૦૦ કલાકે',
          venueMapUrl: data.reception.mapUrl,
          style: baseGujaratiStyle({
            fontSize: 13,
            color: textColor,
            borderColor: '#D4AF37',
            padding: 10,
          }),
        };
        break;
      case 'badge':
        newBlock = {
          id,
          type,
          label: 'તારીખ મુદ્રા (Seal)',
          x: 27,
          y: 74,
          width: 46,
          zIndex: maxZ,
          badgeTop: 'શુભ તારીખ',
          badgeMain: '૧૪ ફેબ્રુઆરી, ૨૦૨૭',
          badgeBottom: 'અમદાવાદ',
          style: baseGujaratiStyle({
            fontSize: 13,
            color: isDarkPage ? '#F6E3A8' : '#6B111F',
            backgroundColor: isDarkPage ? 'rgba(43,6,12,0.75)' : 'rgba(212,175,55,0.14)',
            borderColor: '#D4AF37',
            borderRadius: 999,
            padding: 10,
          }),
        };
        break;
      case 'image':
        newBlock = {
          id,
          type,
          label: 'છબી / QR (Image)',
          x: 28,
          y: 35,
          width: 44,
          zIndex: maxZ,
          style: baseGujaratiStyle({ color: textColor, borderColor: '#D4AF37', padding: 8 }),
        };
        break;
      case 'text':
      default:
        newBlock = {
          id,
          type: 'text',
          label: 'ગુજરાતી લખાણ (Text)',
          x: 14,
          y: 44,
          width: 72,
          zIndex: maxZ,
          text: 'સ્નેહભર્યું આમંત્રણ',
          subText: 'આપશ્રીની સપરિવાર ઉપસ્થિતિ અમારા આનંદમાં અભિવૃદ્ધિ કરશે.',
          style: baseGujaratiStyle({ fontSize: 16, color: textColor, fontWeight: '600' }),
        };
        break;
    }

    addBlock(activePage.id, newBlock);
    setSelectedBlockId(id);
    setRightTab('element');
    notify(`Added ${newBlock.label}`);
  };

  const handleDownloadPdf = async () => {
    try {
      const targetPages = data.pages.filter((p) => Boolean(exportPageRefs.current[p.id]));
      const elements = targetPages.map((p) => exportPageRefs.current[p.id]!);
      const formats = targetPages.map((p) => p.pageFormat || data.paperFormat);

      setExportStatus('Preparing Gujarati fonts...');
      await exportKankotriPdf(
        elements,
        formats,
        `Gujarati-Kankotri-${data.couple.groomFirstEn}-${data.couple.brideFirstEn}-All.pdf`,
        (cur, total) => setExportStatus(`Rendering page ${cur} of ${total}...`),
      );
      setExportStatus(null);
      notify('Full Gujarati Kankotri PDF downloaded!');
    } catch (err) {
      setExportStatus(null);
      notify(err instanceof Error ? err.message : 'PDF generation failed');
    }
  };

  const handleDownloadEnvelopePdf = async () => {
    try {
      const envelopePage =
        data.pages.find(
          (p) => p.pageFormat === 'envelope-with-flap' || p.pageFormat === 'envelope-9x12',
        ) || data.pages[0];
      const el = envelopePage ? exportPageRefs.current[envelopePage.id] : null;
      if (!el || !envelopePage) {
        notify('Envelope Main Page not found.');
        return;
      }
      const envFormat = envelopePage.pageFormat || 'envelope-with-flap';
      setExportStatus('Exporting Envelope PDF...');
      await exportKankotriPdf(
        [el],
        envFormat,
        `Envelope-${envFormat === 'envelope-with-flap' ? '9x14.5-with-Flap' : '9x12'}-${data.couple.groomFirstEn}-${data.couple.brideFirstEn}.pdf`,
      );
      setExportStatus(null);
      notify('Envelope PDF downloaded!');
    } catch (err) {
      setExportStatus(null);
      notify(err instanceof Error ? err.message : 'Envelope PDF export failed');
    }
  };

  const handleDownloadSpreadPdf = async () => {
    try {
      const el = exportSpreadRef.current;
      if (!el) {
        notify('Inside 2-page spread preview is unavailable.');
        return;
      }
      setExportStatus('Exporting 17"×12" Spread...');
      await exportKankotriPdf(
        [el],
        'spread-17x12',
        `Inside-Spread-17x12-${data.couple.groomFirstEn}-${data.couple.brideFirstEn}.pdf`,
      );
      setExportStatus(null);
      notify('17"×12" Inside 2-Page Spread PDF downloaded!');
    } catch (err) {
      setExportStatus(null);
      notify(err instanceof Error ? err.message : '17"×12" Spread PDF export failed');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kankotri-project.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported Kankotri JSON backup');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const res = importJson(reader.result);
        notify(res.ok ? 'Imported Kankotri JSON!' : res.error || 'Import failed');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex min-h-screen flex-col bg-maroon-950 text-ivory-100 lg:h-screen lg:overflow-hidden">
      {/* Top Studio Header */}
      <header className="no-print sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-gold-500/25 bg-maroon-950/95 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold-400/50 bg-gradient-to-br from-maroon-800 to-maroon-950 font-gujaratiSerif text-lg font-bold text-gold-300 shadow">
            શ્રી
          </div>
          <div>
            <h1 className="font-display text-sm font-bold tracking-wide text-gold-200 sm:text-base">
              Gujarati Kankotri PDF Studio
            </h1>
            <p className="text-[11px] text-ivory-200/70">
              Add, Edit, Delete &amp; Drag anywhere • Live syncs with{' '}
              <code className="text-gold-300">/</code>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Paper Format */}
          <select
            value={data.paperFormat}
            onChange={(e) => setPaperFormat(e.target.value as PaperFormat)}
            className="rounded-lg border border-gold-500/30 bg-maroon-900 px-2.5 py-1.5 text-xs text-ivory-100"
          >
            {Object.entries(PAPER_DIMENSIONS).map(([key, info]) => (
              <option key={key} value={key}>
                {info.label}
              </option>
            ))}
          </select>

          {/* Zoom */}
          <div className="flex items-center rounded-lg border border-gold-500/30 bg-maroon-900">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.1).toFixed(2))))}
              className="p-1.5 text-ivory-200 hover:text-gold-200"
              title="Zoom Out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 text-xs font-medium text-gold-200">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
              className="p-1.5 text-ivory-200 hover:text-gold-200"
              title="Zoom In"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportJson}
            title="Export JSON Backup"
            className="rounded-lg border border-gold-500/30 bg-maroon-900 p-2 text-xs text-ivory-200 hover:border-gold-400 hover:text-gold-200"
          >
            <FileJson className="h-4 w-4" />
          </button>
          <label
            title="Import JSON Backup"
            className="cursor-pointer rounded-lg border border-gold-500/30 bg-maroon-900 p-2 text-xs text-ivory-200 hover:border-gold-400 hover:text-gold-200"
          >
            <Upload className="h-4 w-4" />
            <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all Kankotri pages and Reception details to defaults?')) {
                resetAll();
                setSelectedBlockId(null);
                notify('Reset to sample Gujarati Kankotri');
              }
            }}
            title="Reset to Defaults"
            className="rounded-lg border border-gold-500/30 bg-maroon-900 p-2 text-xs text-ivory-200 hover:border-rose-400 hover:text-rose-200"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="hidden items-center gap-1.5 rounded-lg border border-gold-400/40 bg-maroon-900 px-3 py-1.5 text-xs font-medium text-gold-200 hover:bg-maroon-800 sm:flex"
          >
            <Printer className="h-3.5 w-3.5" /> Print
          </button>

          <button
            type="button"
            disabled={Boolean(exportStatus)}
            onClick={handleDownloadEnvelopePdf}
            title="Export Envelope Main Page at exact 9×12 inch"
            className="rounded-lg border border-gold-400/50 bg-maroon-900 px-2.5 py-1.5 text-xs font-semibold text-gold-200 transition hover:bg-maroon-800 disabled:opacity-60"
          >
            9×12 Envelope PDF
          </button>

          <button
            type="button"
            disabled={Boolean(exportStatus)}
            onClick={handleDownloadSpreadPdf}
            title="Export Page 1 & 2 together at exact 17×12 inch landscape"
            className="rounded-lg border border-gold-400/50 bg-maroon-900 px-2.5 py-1.5 text-xs font-semibold text-gold-200 transition hover:bg-maroon-800 disabled:opacity-60"
          >
            17×12 Spread PDF
          </button>

          <button
            type="button"
            disabled={Boolean(exportStatus)}
            onClick={handleDownloadPdf}
            className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500 px-3.5 py-1.5 text-xs font-bold text-maroon-950 shadow-lg shadow-gold-500/20 transition hover:brightness-110 disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            {exportStatus || 'Full PDF'}
          </button>

          <Link
            to="/"
            className="flex items-center gap-1.5 rounded-lg border border-gold-400/50 bg-maroon-800/80 px-3 py-1.5 text-xs font-semibold text-gold-100 transition hover:bg-maroon-700"
          >
            <span>3D Reception Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Main 3-Pane Workspace */}
      <div className="no-print grid flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-[250px_minmax(0,1fr)_310px] lg:overflow-hidden xl:grid-cols-[280px_minmax(0,1fr)_340px]">
        {/* LEFT SIDEBAR: Pages + Frame + Add Elements */}
        <aside className="flex flex-col gap-4 border-b border-gold-500/20 bg-maroon-950/80 p-3.5 lg:min-h-0 lg:overflow-y-auto lg:border-b-0 lg:border-r">
          {/* Pages Manager */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-300">
                <Layers className="h-3.5 w-3.5" /> Kankotri Pages ({data.pages.length})
              </span>
              <button
                type="button"
                onClick={() => handleAddNewPage('blank')}
                className="flex items-center gap-1 rounded bg-gold-500/20 px-2 py-1 text-[11px] font-semibold text-gold-200 hover:bg-gold-500/35"
              >
                <FilePlus2 className="h-3 w-3" /> Add Page
              </button>
            </div>

            <div className="space-y-1.5">
              {data.pages.map((p, idx) => {
                const isActive = p.id === activePage?.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      setActivePageId(p.id);
                      setSelectedBlockId(null);
                    }}
                    className={`group flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-xs transition ${
                      isActive
                        ? 'border-gold-400 bg-maroon-800/80 text-gold-100 shadow'
                        : 'border-gold-500/15 bg-maroon-900/35 text-ivory-200/80 hover:border-gold-500/40'
                    }`}
                  >
                    <span className="truncate font-gujaratiSerif font-medium">
                      {idx + 1}. {p.title.replace(/^[૧૨૩૪૫૬૭૮૯૦\d]+\.\s*/, '')}
                    </span>
                    <div className="ml-1 flex items-center gap-0.5 opacity-80 group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          reorderPage(p.id, 'up');
                        }}
                        className="rounded p-1 hover:bg-maroon-950"
                        title="Move Up"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          reorderPage(p.id, 'down');
                        }}
                        className="rounded p-1 hover:bg-maroon-950"
                        title="Move Down"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          duplicatePage(p.id);
                          notify('Duplicated page');
                        }}
                        className="rounded p-1 hover:bg-maroon-950"
                        title="Duplicate Page"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      {data.pages.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deletePage(p.id);
                            if (isActive && data.pages[0]) setActivePageId(data.pages[0].id);
                            notify('Deleted page');
                          }}
                          className="rounded p-1 text-rose-300 hover:bg-rose-950"
                          title="Delete Page"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => handleAddNewPage('tahuko')}
                className="flex-1 rounded border border-gold-500/25 bg-maroon-900/50 py-1 text-[10px] text-gold-200 hover:border-gold-400"
              >
                + ટહુકો Page
              </button>
              <button
                type="button"
                onClick={() => handleAddNewPage('photo')}
                className="flex-1 rounded border border-gold-500/25 bg-maroon-900/50 py-1 text-[10px] text-gold-200 hover:border-gold-400"
              >
                + Photo/QR Page
              </button>
            </div>
          </div>

          {/* Active Page Theme, Colors & Border */}
          {activePage && (
            <div className="space-y-2.5 rounded-xl border border-gold-500/20 bg-maroon-900/35 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-semibold text-gold-300">
                  <Palette className="h-3.5 w-3.5" /> Page Colors &amp; Border
                </span>
                <button
                  type="button"
                  onClick={applyActiveThemeToAllPages}
                  className="rounded bg-gold-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-gold-200 hover:bg-gold-500/35"
                >
                  Apply All
                </button>
              </div>
              <input
                type="text"
                value={activePage.title}
                onChange={(e) => updatePage(activePage.id, { title: e.target.value })}
                className="w-full rounded border border-gold-500/25 bg-maroon-950 px-2 py-1 font-gujaratiSerif text-xs text-ivory-100"
              />

              {/* 9 Selective Color Theme Swatches */}
              <div className="space-y-1">
                <span className="text-[10px] text-ivory-200/70">Select Color Theme (9 Presets):</span>
                <div className="grid grid-cols-5 gap-1.5">
                  {PAGE_COLOR_THEMES.map((theme) => {
                    const selected = activePage.background === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        title={theme.label}
                        onClick={() => applyThemeToPage(activePage, theme.id)}
                        style={{
                          backgroundColor: theme.swatchHex,
                          borderColor: selected ? '#FBBF24' : theme.accentHex,
                        }}
                        className={`h-7 rounded-md border-2 transition hover:scale-105 ${
                          selected ? 'ring-2 ring-amber-400 ring-offset-1 ring-offset-maroon-950' : ''
                        }`}
                      />
                    );
                  })}
                  <button
                    type="button"
                    title="Custom User Color"
                    onClick={() =>
                      applyThemeToPage(
                        activePage,
                        'custom',
                        activePage.customBgColor || '#4A0E17',
                        activePage.customAccentColor || '#D4AF37',
                      )
                    }
                    className={`flex h-7 items-center justify-center rounded-md border-2 border-dashed border-gold-400 bg-maroon-950 text-[9px] font-bold text-gold-200 ${
                      activePage.background === 'custom' ? 'ring-2 ring-amber-400' : ''
                    }`}
                  >
                    Custom
                  </button>
                </div>
              </div>

              {/* User Choice Custom Color Pickers */}
              <div className="grid grid-cols-2 gap-2 rounded-lg border border-gold-500/20 bg-maroon-950/60 p-2">
                <label className="flex items-center justify-between gap-1 text-[10px] text-ivory-200/80">
                  <span>Custom Bg</span>
                  <input
                    type="color"
                    value={
                      activePage.customBgColor ||
                      PAGE_COLOR_THEMES.find((t) => t.id === activePage.background)?.swatchHex ||
                      '#4a0e17'
                    }
                    onChange={(e) =>
                      applyThemeToPage(
                        activePage,
                        'custom',
                        e.target.value,
                        activePage.customAccentColor,
                      )
                    }
                    className="h-6 w-8 cursor-pointer rounded border border-gold-500/40 bg-transparent"
                  />
                </label>
                <label className="flex items-center justify-between gap-1 text-[10px] text-ivory-200/80">
                  <span>Border Gold</span>
                  <input
                    type="color"
                    value={
                      activePage.customAccentColor ||
                      PAGE_COLOR_THEMES.find((t) => t.id === activePage.background)?.accentHex ||
                      '#D4AF37'
                    }
                    onChange={(e) =>
                      updatePage(activePage.id, { customAccentColor: e.target.value })
                    }
                    className="h-6 w-8 cursor-pointer rounded border border-gold-500/40 bg-transparent"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-[10px] text-ivory-200/70">Ornate Border Style</span>
                <select
                  value={activePage.borderStyle}
                  onChange={(e) =>
                    updatePage(activePage.id, { borderStyle: e.target.value as BorderStyle })
                  }
                  className="w-full rounded border border-gold-500/25 bg-maroon-950 px-2 py-1.5 text-[11px] text-ivory-100"
                >
                  <option value="envelope-gold-window">Envelope 9×12 Gold Frame</option>
                  <option value="editorial-classic">Editorial Classic (Ivory Ink)</option>
                  <option value="rajwadi-arch">Rajwadi Arch</option>
                  <option value="mandala-frame">Mandala Frame</option>
                  <option value="bandhani-corners">Bandhani Corners</option>
                  <option value="double-zari">Double Zari</option>
                  <option value="minimal">Minimal</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[10px] text-ivory-200/70">This Page Physical Sheet Size</span>
                <select
                  value={activePage.pageFormat || data.paperFormat}
                  onChange={(e) =>
                    updatePage(activePage.id, { pageFormat: e.target.value as PaperFormat })
                  }
                  className="w-full rounded border border-gold-500/25 bg-maroon-950 px-2 py-1.5 text-[11px] text-ivory-100"
                >
                  <option value="envelope-with-flap">Envelope 9"×12" + Top Flap (9"×14.5")</option>
                  <option value="envelope-9x12">Envelope Main Page (9" × 12")</option>
                  <option value="sheet-8.5x12">Inside Single Page (8.5" × 12")</option>
                  <option value="a5">A5 Portrait</option>
                  <option value="5x7">5×7 Royal Card</option>
                  <option value="a4">A4 Portrait</option>
                </select>
              </label>
            </div>
          )}

          {/* Add Elements Palette */}
          <div className="space-y-2 rounded-xl border border-gold-500/20 bg-maroon-900/35 p-3">
            <div className="text-xs font-semibold text-gold-300">+ Add Element to Page</div>
            <p className="text-[10px] text-ivory-200/65">
              Click to add any block, then drag it anywhere on the page.
            </p>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              {[
                { type: 'mantra' as const, label: 'Mantra / શ્લોક', icon: Sparkles },
                { type: 'motif' as const, label: 'Ganesh / Motif', icon: Sparkles },
                { type: 'couple' as const, label: 'Couple / વર-કન્યા', icon: Heart },
                { type: 'text' as const, label: 'Gujarati Text', icon: Type },
                { type: 'events' as const, label: 'Events / પ્રસંગો', icon: CalendarDays },
                { type: 'family' as const, label: 'Family / ટહુકો', icon: Users },
                { type: 'venue' as const, label: 'Venue / સ્થળ', icon: MapPin },
                { type: 'badge' as const, label: 'Date Seal / મુદ્રા', icon: BadgeCheck },
                { type: 'image' as const, label: 'Photo / QR Code', icon: ImageIcon },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => handleAddBlock(item.type)}
                    className="flex items-center gap-1.5 rounded-lg border border-gold-500/20 bg-maroon-950/70 px-2 py-1.5 text-left text-ivory-100 transition hover:border-gold-400 hover:bg-maroon-800/70"
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 text-gold-400" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* CENTER WORKSPACE: Interactive Kankotri Canvas */}
        <main className="relative flex flex-col items-center overflow-auto bg-bandhani bg-maroon-950 p-4 sm:p-8 lg:min-h-0">
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2 rounded-full border border-gold-500/25 bg-maroon-900/75 px-3.5 py-1.5 text-xs backdrop-blur">
            <div className="flex items-center rounded-full border border-gold-500/30 bg-maroon-950/70 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setViewMode('single')}
                className={`rounded-full px-2.5 py-0.5 font-semibold transition ${
                  viewMode === 'single' ? 'bg-gold-500 text-maroon-950' : 'text-ivory-200/80 hover:text-gold-200'
                }`}
              >
                Single Page
              </button>
              <button
                type="button"
                onClick={() => setViewMode('spread-17x12')}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold transition ${
                  viewMode === 'spread-17x12'
                    ? 'bg-gold-500 text-maroon-950'
                    : 'text-ivory-200/80 hover:text-gold-200'
                }`}
              >
                <BookOpen className="h-3 w-3" /> 17"×12" Inside Spread
              </button>
            </div>

            {viewMode === 'spread-17x12' && (
              <button
                type="button"
                onClick={() => setSwapSpreadSides((s) => !s)}
                className="inline-flex items-center gap-1 rounded-full border border-gold-400/40 bg-maroon-950/70 px-2.5 py-0.5 text-[11px] font-medium text-gold-200 hover:bg-maroon-800"
                title="Swap Left & Right pages in 17×12 spread"
              >
                <ArrowLeftRight className="h-3 w-3" /> Swap L ↔ R
              </button>
            )}

            <span className="font-gujaratiSerif font-semibold text-gold-200">
              {viewMode === 'spread-17x12' ? '૧૭" × ૧૨" ખુલ્લું પાનું (Page 1 & 2)' : activePage?.title}
            </span>
            <span className="text-ivory-200/40">|</span>
            <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-ivory-200/80">
              <input
                type="checkbox"
                checked={showGuides}
                onChange={(e) => setShowGuides(e.target.checked)}
                className="accent-gold-400"
              />
              Snap Guides
            </label>
          </div>

          {viewMode === 'single' && activePage && (
            <KankotriPageRenderer
              page={activePage}
              events={data.events}
              paperFormat={data.paperFormat}
              scale={zoom}
              interactive={true}
              showGuides={showGuides}
              selectedBlockId={selectedBlockId}
              onSelectBlock={(id) => {
                setSelectedBlockId(id);
                if (id) setRightTab('element');
              }}
              onMoveBlock={(blockId, x, y) => updateBlock(activePage.id, blockId, { x, y })}
              onResizeBlock={(blockId, width) => updateBlock(activePage.id, blockId, { width })}
            />
          )}

          {viewMode === 'spread-17x12' && spreadLeftPage && spreadRightPage && (
            <div className="relative flex items-start rounded-md shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
              <KankotriPageRenderer
                page={{ ...spreadLeftPage, pageFormat: 'sheet-8.5x12' }}
                events={data.events}
                paperFormat="sheet-8.5x12"
                scale={Number((zoom * 0.68).toFixed(2))}
                interactive={true}
                showGuides={showGuides}
                selectedBlockId={activePage?.id === spreadLeftPage.id ? selectedBlockId : null}
                onSelectBlock={(id) => {
                  setActivePageId(spreadLeftPage.id);
                  setSelectedBlockId(id);
                  if (id) setRightTab('element');
                }}
                onMoveBlock={(blockId, x, y) => updateBlock(spreadLeftPage.id, blockId, { x, y })}
                onResizeBlock={(blockId, width) => updateBlock(spreadLeftPage.id, blockId, { width })}
              />
              {/* Center 17" Fold Crease */}
              <div className="pointer-events-none z-30 self-stretch border-l-2 border-dashed border-amber-500/65" />
              <KankotriPageRenderer
                page={{ ...spreadRightPage, pageFormat: 'sheet-8.5x12' }}
                events={data.events}
                paperFormat="sheet-8.5x12"
                scale={Number((zoom * 0.68).toFixed(2))}
                interactive={true}
                showGuides={showGuides}
                selectedBlockId={activePage?.id === spreadRightPage.id ? selectedBlockId : null}
                onSelectBlock={(id) => {
                  setActivePageId(spreadRightPage.id);
                  setSelectedBlockId(id);
                  if (id) setRightTab('element');
                }}
                onMoveBlock={(blockId, x, y) => updateBlock(spreadRightPage.id, blockId, { x, y })}
                onResizeBlock={(blockId, width) => updateBlock(spreadRightPage.id, blockId, { width })}
              />
            </div>
          )}
        </main>

        {/* RIGHT SIDEBAR: Block Editor OR Master Wedding Data */}
        <aside className="flex flex-col border-t border-gold-500/20 bg-maroon-950/90 lg:min-h-0 lg:overflow-hidden lg:border-t-0 lg:border-l">
          <div className="grid shrink-0 grid-cols-2 border-b border-gold-500/20 p-2">
            <button
              type="button"
              onClick={() => setRightTab('element')}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                rightTab === 'element'
                  ? 'bg-gold-500 text-maroon-950 shadow'
                  : 'text-ivory-200/75 hover:text-gold-200'
              }`}
            >
              Place & Edit Block
            </button>
            <button
              type="button"
              onClick={() => setRightTab('master')}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                rightTab === 'master'
                  ? 'bg-gold-500 text-maroon-950 shadow'
                  : 'text-ivory-200/75 hover:text-gold-200'
              }`}
            >
              Master Data & Events
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5">
            {rightTab === 'element' && activePage ? (
              <BlockEditorPanel
                page={activePage}
                block={selectedBlock}
                events={data.events}
                onSelectBlock={setSelectedBlockId}
                onUpdateBlock={(patch) =>
                  selectedBlock && updateBlock(activePage.id, selectedBlock.id, patch)
                }
                onDeleteBlock={() => {
                  if (!selectedBlock) return;
                  deleteBlock(activePage.id, selectedBlock.id);
                  setSelectedBlockId(null);
                  notify('Deleted element from page');
                }}
                onDuplicateBlock={() => {
                  if (!selectedBlock) return;
                  duplicateBlock(activePage.id, selectedBlock.id);
                  notify('Duplicated element');
                }}
                onBringLayer={(dir) => {
                  if (!selectedBlock) return;
                  bringBlockLayer(activePage.id, selectedBlock.id, dir);
                }}
              />
            ) : (
              <MasterWeddingEditor onSynced={() => notify('Synced Couple & Venue onto Kankotri pages')} />
            )}
          </div>
        </aside>
      </div>

      {/* Off-screen clean render pages for multi-page PDF Export AND 17x12 Spread PDF */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[99999px] top-0 print:static print:left-0"
      >
        {data.pages.map((page) => (
          <KankotriPageRenderer
            key={page.id}
            page={page}
            events={data.events}
            paperFormat={data.paperFormat}
            scale={1}
            interactive={false}
            innerRef={(el) => {
              exportPageRefs.current[page.id] = el;
            }}
          />
        ))}

        {/* Off-screen exact 17" × 12" (1134 × 800 px) Combined Inside Spread for Landscape PDF Export */}
        {spreadLeftPage && spreadRightPage && (
          <div
            ref={exportSpreadRef}
            style={{ width: 1134, height: 800 }}
            className="no-print flex items-start overflow-hidden"
          >
            <KankotriPageRenderer
              page={{ ...spreadLeftPage, pageFormat: 'sheet-8.5x12' }}
              events={data.events}
              paperFormat="sheet-8.5x12"
              scale={1}
              interactive={false}
            />
            <KankotriPageRenderer
              page={{ ...spreadRightPage, pageFormat: 'sheet-8.5x12' }}
              events={data.events}
              paperFormat="sheet-8.5x12"
              scale={1}
              interactive={false}
            />
          </div>
        )}
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-50 rounded-xl border border-gold-400/60 bg-maroon-900/95 px-4 py-2.5 text-xs font-semibold text-gold-200 shadow-2xl backdrop-blur">
          {toast}
        </div>
      )}
    </div>
  );
};
