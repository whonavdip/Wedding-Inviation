import React, { useRef, useState } from 'react';
import type { KankotriBlock, KankotriPage, PaperFormat, WeddingEvent } from '../../types/invitation';
import { buildGoogleMapsDirectionsUrl, splitTextWithPhones } from '../../utils/linkHelpers';
import { getPageBackgroundClasses, GujaratiMotifSvg, PageBorderOverlay } from './GujaratiMotifs';

export const PAPER_DIMENSIONS: Record<
  PaperFormat,
  { widthPx: number; heightPx: number; pdfWidthMm: number; pdfHeightMm: number; label: string }
> = {
  'envelope-with-flap': {
    widthPx: 600,
    heightPx: 967,
    pdfWidthMm: 228.6,
    pdfHeightMm: 368.3,
    label: 'Envelope 9×12 in + Top Flap (9×14.5 in)',
  },
  'envelope-9x12': {
    widthPx: 600,
    heightPx: 800,
    pdfWidthMm: 228.6,
    pdfHeightMm: 304.8,
    label: 'Envelope 9×12 in (Main Panel Only)',
  },
  'sheet-8.5x12': {
    widthPx: 567,
    heightPx: 800,
    pdfWidthMm: 215.9,
    pdfHeightMm: 304.8,
    label: 'Inside Page 8.5×12 in (Half of 17×12)',
  },
  'spread-17x12': {
    widthPx: 1134,
    heightPx: 800,
    pdfWidthMm: 431.8,
    pdfHeightMm: 304.8,
    label: 'Inside Spread 17×12 in (Full 2-Page)',
  },
  a5: { widthPx: 560, heightPx: 794, pdfWidthMm: 148, pdfHeightMm: 210, label: 'A5 Portrait (148×210 mm)' },
  '5x7': { widthPx: 560, heightPx: 784, pdfWidthMm: 127, pdfHeightMm: 177.8, label: '5×7 Royal Card' },
  a4: { widthPx: 560, heightPx: 792, pdfWidthMm: 210, pdfHeightMm: 297, label: 'A4 Portrait (210×297 mm)' },
};

interface Props {
  page: KankotriPage;
  events: WeddingEvent[];
  paperFormat: PaperFormat;
  scale?: number;
  interactive?: boolean;
  showGuides?: boolean;
  selectedBlockId?: string | null;
  onSelectBlock?: (blockId: string | null) => void;
  onMoveBlock?: (blockId: string, x: number, y: number) => void;
  onResizeBlock?: (blockId: string, width: number) => void;
  innerRef?: React.Ref<HTMLDivElement>;
}

export const KankotriPageRenderer: React.FC<Props> = ({
  page,
  events,
  paperFormat,
  scale = 1,
  interactive = false,
  showGuides = true,
  selectedBlockId = null,
  onSelectBlock,
  onMoveBlock,
  onResizeBlock,
  innerRef,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const resolvedFormat = page.pageFormat || paperFormat;
  const { widthPx, heightPx } = PAPER_DIMENSIONS[resolvedFormat];
  const { bgStyle, accentHex, isDark } = getPageBackgroundClasses(
    page.background,
    page.customBgColor,
    page.customAccentColor,
  );

  const renderTextWithClickablePhones = (line: string) => {
    const parts = splitTextWithPhones(line);
    return parts.map((part, idx) =>
      part.type === 'phone' && part.telHref ? (
        <a
          key={idx}
          href={part.telHref}
          data-pdf-link={part.telHref}
          onClick={(e) => {
            if (interactive) e.preventDefault();
          }}
          style={{
            color: isDark ? '#F6E3A8' : '#7A1626',
            textDecoration: 'underline',
            textUnderlineOffset: '2px',
            fontWeight: 600,
          }}
        >
          📞 {part.value}
        </a>
      ) : (
        <React.Fragment key={idx}>{part.value}</React.Fragment>
      ),
    );
  };

  const [snapGuideX, setSnapGuideX] = useState<number | null>(null);
  const [snapGuideY, setSnapGuideY] = useState<number | null>(null);

  const setRefs = (el: HTMLDivElement | null) => {
    containerRef.current = el;
    if (typeof innerRef === 'function') {
      innerRef(el);
    } else if (innerRef && 'current' in innerRef) {
      (innerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
    }
  };

  const handleDragStart = (e: React.PointerEvent, block: KankotriBlock) => {
    if (!interactive || !onMoveBlock) return;
    e.stopPropagation();
    onSelectBlock?.(block.id);

    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = block.x;
    const origY = block.y;

    const onMove = (ev: PointerEvent) => {
      const dxPct = ((ev.clientX - startX) / rect.width) * 100;
      const dyPct = ((ev.clientY - startY) / rect.height) * 100;
      const isQuarterTurn = Math.abs(block.style.rotation || 0) % 180 === 90;
      const maxLeft = isQuarterTurn ? 96 : Math.max(2, 98 - block.width);
      let nextX = Math.max(2, Math.min(maxLeft, origX + dxPct));
      let nextY = Math.max(2, Math.min(94, origY + dyPct));

      if (showGuides) {
        const centerX = nextX + block.width / 2;
        if (Math.abs(centerX - 50) < 1.8) {
          nextX = 50 - block.width / 2;
          setSnapGuideX(50);
        } else {
          setSnapGuideX(null);
        }
        if (Math.abs(nextY - 50) < 1.6) {
          nextY = 50;
          setSnapGuideY(50);
        } else {
          setSnapGuideY(null);
        }
      }

      onMoveBlock(block.id, Number(nextX.toFixed(1)), Number(nextY.toFixed(1)));
    };

    const onUp = () => {
      setSnapGuideX(null);
      setSnapGuideY(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleResizeStart = (e: React.PointerEvent, block: KankotriBlock) => {
    if (!interactive || !onResizeBlock) return;
    e.stopPropagation();
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const startX = e.clientX;
    const origW = block.width;

    const onMove = (ev: PointerEvent) => {
      const dxPct = ((ev.clientX - startX) / rect.width) * 100;
      const nextW = Math.max(14, Math.min(96 - block.x, origW + dxPct));
      onResizeBlock(block.id, Number(nextW.toFixed(1)));
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const renderBlockContent = (block: KankotriBlock) => {
    const s = block.style;
    const commonTextStyle: React.CSSProperties = {
      fontFamily: `"${s.fontFamily}", "Noto Sans Gujarati", serif`,
      fontSize: `${s.fontSize}px`,
      color: s.color,
      textAlign: s.textAlign,
      fontWeight: s.fontWeight,
      lineHeight: s.lineHeight,
    };

    switch (block.type) {
      case 'mantra':
        if (block.leftSubText || block.rightSubText) {
          return (
            <div style={commonTextStyle} className="grid grid-cols-3 items-start gap-2">
              <div
                style={{
                  fontSize: `${Math.max(8, Math.round(s.fontSize * 0.78))}px`,
                  lineHeight: 1.35,
                  textAlign: 'left',
                }}
              >
                {block.leftSubText}
              </div>
              <div className="text-center">
                <div className="font-bold tracking-wide">{block.text}</div>
                {block.subText && (
                  <div
                    style={{
                      fontSize: `${Math.max(8, Math.round(s.fontSize * 0.68))}px`,
                      opacity: 0.9,
                      marginTop: 2,
                      fontWeight: 500,
                    }}
                  >
                    {block.subText}
                  </div>
                )}
              </div>
              <div
                style={{
                  fontSize: `${Math.max(8, Math.round(s.fontSize * 0.78))}px`,
                  lineHeight: 1.35,
                  textAlign: 'right',
                }}
              >
                {block.rightSubText}
              </div>
            </div>
          );
        }
        return (
          <div style={commonTextStyle}>
            <div className="tracking-wide">{block.text}</div>
            {block.subText && (
              <div
                style={{
                  fontSize: `${Math.max(10, Math.round(s.fontSize * 0.68))}px`,
                  opacity: 0.9,
                  marginTop: 4,
                  fontWeight: 500,
                }}
              >
                {block.subText}
              </div>
            )}
          </div>
        );

      case 'motif': {
        if (block.customImageUrl) {
          const shapeClass =
            block.imageShape === 'circle'
              ? 'rounded-full'
              : block.imageShape === 'arch'
                ? 'rounded-t-full rounded-b-lg'
                : block.imageShape === 'rounded'
                  ? 'rounded-xl'
                  : '';
          return (
            <div className="flex items-center justify-center">
              <img
                src={block.customImageUrl}
                alt={block.label}
                style={{
                  height: `${block.motifSize || 88}px`,
                  width: block.imageShape === 'circle' ? `${block.motifSize || 88}px` : 'auto',
                  border:
                    block.imageShape && block.imageShape !== 'none'
                      ? `1.5px solid ${accentHex}`
                      : 'none',
                }}
                className={`max-w-full object-contain ${shapeClass}`}
              />
            </div>
          );
        }
        return (
          <div style={{ width: '100%', textAlign: 'center', lineHeight: 0 }}>
            <GujaratiMotifSvg
              kind={block.motifKind || 'ganesha'}
              color={s.color || accentHex}
              size={block.motifSize || 72}
            />
          </div>
        );
      }

      case 'couple': {
        const renderSingleBanner = () => {
          const line = block.groomLine || '';
          if (!block.brideLine && line.includes('સંગે')) {
            const parts = line.split('સંગે');
            return (
              <div
                style={{
                  fontSize: `${s.fontSize}px`,
                  fontWeight: s.fontWeight,
                  letterSpacing: '0.01em',
                }}
              >
                <span>{parts[0]?.trim()}</span>
                <span
                  style={{
                    fontSize: `${Math.max(12, Math.round(s.fontSize * 0.66))}px`,
                    color: isDark ? '#E8B948' : '#92691B',
                    fontFamily: '"Noto Serif Gujarati", "Rasa", serif',
                    fontWeight: 700,
                    margin: '0 10px',
                  }}
                >
                  સંગે
                </span>
                <span>{parts.slice(1).join('સંગે').trim()}</span>
              </div>
            );
          }
          return <div style={{ fontSize: `${s.fontSize}px`, fontWeight: s.fontWeight }}>{line}</div>;
        };

        return (
          <div style={commonTextStyle}>
            {renderSingleBanner()}
            {block.groomParentsLine && (
              <div
                style={{
                  fontSize: `${Math.max(10, Math.round(s.fontSize * 0.56))}px`,
                  fontWeight: 500,
                  opacity: 0.9,
                  marginTop: 2,
                }}
              >
                {block.groomParentsLine}
              </div>
            )}
            {block.connectorLine && (
              <div
                style={{
                  fontSize: `${Math.max(11, Math.round(s.fontSize * 0.62))}px`,
                  color: isDark ? '#E8B948' : '#92691B',
                  fontWeight: 600,
                  margin: '6px 0',
                }}
              >
                — {block.connectorLine} —
              </div>
            )}
            {block.brideLine && (
              <div style={{ fontSize: `${s.fontSize}px`, fontWeight: s.fontWeight }}>{block.brideLine}</div>
            )}
            {block.brideParentsLine && (
              <div
                style={{
                  fontSize: `${Math.max(10, Math.round(s.fontSize * 0.56))}px`,
                  fontWeight: 500,
                  opacity: 0.9,
                  marginTop: 2,
                }}
              >
                {block.brideParentsLine}
              </div>
            )}
          </div>
        );
      }

      case 'text':
        return (
          <div style={commonTextStyle} className="whitespace-pre-line">
            {block.text && <div>{renderTextWithClickablePhones(block.text)}</div>}
            {block.subText && (
              <div
                style={{
                  fontSize: `${Math.max(11, Math.round(s.fontSize * 0.65))}px`,
                  fontWeight: 500,
                  marginTop: block.text ? 6 : 0,
                  opacity: 0.92,
                }}
              >
                {renderTextWithClickablePhones(block.subText)}
              </div>
            )}
          </div>
        );

      case 'events': {
        const list =
          block.eventIds && block.eventIds.length > 0
            ? events.filter((ev) => block.eventIds!.includes(ev.id))
            : events;
        const getEventIconKind = (ev: WeddingEvent) => {
          switch (ev.iconKind) {
            case 'ganesha':
              return 'ganesha';
            case 'haldi':
              return 'haldi-kalash';
            case 'garba':
              return 'dandiya-garba';
            case 'jaan':
              return 'palanquin-car';
            case 'hast-melap':
              return 'hast-melap';
            case 'reception':
              return 'dhol-shehnai';
            case 'feast':
              return 'feast-thali';
            default:
              return ev.isReception ? 'feast-thali' : 'kalash-swastik';
          }
        };
        return (
          <div style={commonTextStyle}>
            {block.eventsHeading && (
              <div
                style={{
                  fontSize: `${Math.round(s.fontSize * 1.32)}px`,
                  fontWeight: 700,
                  color: isDark ? '#F6E3A8' : '#3B0B14',
                  marginBottom: block.columns === 3 ? 8 : 10,
                }}
              >
                {block.eventsHeading}
              </div>
            )}
            {block.columns === 3 ? (
              <div className="grid grid-cols-3 text-center">
                {list.map((ev, idx) => {
                  const hasVenue = Boolean(ev.venueGu?.trim() || ev.venueEn?.trim());
                  const hasMapUrl = Boolean(ev.mapUrl?.trim() || ev.venueEn?.trim());
                  const colIdx = idx % 3;
                  const rowIdx = Math.floor(idx / 3);
                  return (
                    <div
                      key={ev.id}
                      style={{
                        borderRight:
                          colIdx < 2
                            ? `1px dashed ${isDark ? 'rgba(212,175,55,0.35)' : 'rgba(146,105,27,0.4)'}`
                            : 'none',
                        borderTop:
                          rowIdx > 0
                            ? `1px solid ${isDark ? 'rgba(212,175,55,0.3)' : 'rgba(146,105,27,0.35)'}`
                            : 'none',
                        padding: '6px 5px',
                      }}
                    >
                      <div className="mb-1 flex justify-center">
                        <GujaratiMotifSvg
                          kind={getEventIconKind(ev)}
                          color={isDark ? '#E8B948' : '#4A0E17'}
                          size={28}
                        />
                      </div>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: `${Math.max(10, Math.round(s.fontSize * 0.96))}px`,
                          color: ev.isReception ? (isDark ? '#F6E3A8' : '#6B111F') : s.color,
                        }}
                      >
                        {ev.titleGu}
                      </div>
                      <div
                        style={{
                          fontSize: `${Math.max(8, Math.round(s.fontSize * 0.74))}px`,
                          opacity: 0.9,
                          marginTop: 2,
                        }}
                      >
                        {ev.dateGu}
                      </div>
                      <div
                        style={{
                          fontSize: `${Math.max(8, Math.round(s.fontSize * 0.74))}px`,
                          fontWeight: 600,
                          opacity: 0.92,
                        }}
                      >
                        {ev.timeGu}
                      </div>
                      {hasVenue && (
                        <div
                          style={{
                            fontSize: `${Math.max(8, Math.round(s.fontSize * 0.7))}px`,
                            marginTop: 2,
                            opacity: 0.88,
                          }}
                        >
                          {hasMapUrl ? (
                            <a
                              href={buildGoogleMapsDirectionsUrl(ev.venueEn || ev.venueGu, ev.mapUrl)}
                              target="_blank"
                              rel="noreferrer"
                              data-pdf-link={buildGoogleMapsDirectionsUrl(
                                ev.venueEn || ev.venueGu,
                                ev.mapUrl,
                              )}
                              onClick={(e) => {
                                if (interactive) e.preventDefault();
                              }}
                              style={{
                                color: 'inherit',
                                textDecoration: 'underline',
                                textUnderlineOffset: '2px',
                              }}
                            >
                              {ev.venueGu}
                            </a>
                          ) : (
                            ev.venueGu
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className={
                  block.columns === 2 ? 'grid grid-cols-2 gap-2.5 text-left' : 'flex flex-col gap-2.5'
                }
              >
                {list.map((ev) => (
                  <div
                    key={ev.id}
                    style={{
                      borderBottom: `1px dashed ${isDark ? 'rgba(212,175,55,0.35)' : 'rgba(146,105,27,0.35)'}`,
                      paddingBottom: 6,
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: `${Math.round(s.fontSize * 1.04)}px`,
                        color: ev.isReception ? (isDark ? '#F6E3A8' : '#8A1C39') : s.color,
                      }}
                    >
                      {ev.isReception ? '★ ' : '✦ '}
                      {ev.titleGu}
                    </div>
                    <div style={{ fontSize: `${Math.max(10, Math.round(s.fontSize * 0.85))}px`, opacity: 0.92 }}>
                      {ev.dateGu} • {ev.timeGu}
                    </div>
                    <div style={{ fontSize: `${Math.max(10, Math.round(s.fontSize * 0.82))}px`, opacity: 0.88 }}>
                      <a
                        href={buildGoogleMapsDirectionsUrl(ev.venueEn || ev.venueGu, ev.mapUrl)}
                        target="_blank"
                        rel="noreferrer"
                        data-pdf-link={buildGoogleMapsDirectionsUrl(ev.venueEn || ev.venueGu, ev.mapUrl)}
                        onClick={(e) => {
                          if (interactive) e.preventDefault();
                        }}
                        style={{
                          color: 'inherit',
                          textDecoration: 'underline',
                          textUnderlineOffset: '2px',
                        }}
                      >
                        📍 સ્થળ: {ev.venueGu}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }

      case 'family':
        return (
          <div style={commonTextStyle}>
            {block.familyHeading && (
              <div
                style={{
                  fontSize: `${Math.round(s.fontSize * 1.2)}px`,
                  fontWeight: 700,
                  color: isDark ? '#F6E3A8' : '#3B0B14',
                  marginBottom: 6,
                }}
              >
                {block.familyHeading}
              </div>
            )}
            <div className="flex flex-col gap-2">
              {(block.familyGroups || []).map((grp) => (
                <div key={grp.id}>
                  {grp.title && (
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: `${Math.round(s.fontSize * 1.02)}px`,
                        color: isDark ? '#E8B948' : '#4A0E17',
                        marginBottom: 4,
                      }}
                    >
                      :: {grp.title} ::
                    </div>
                  )}
                  {block.familyLayout === 'paired-2col' ? (
                    <div className="flex flex-col gap-0.5 text-left">
                      {grp.lines.map((line, idx) => {
                        const [leftCol, rightCol = ''] = line.split('|').map((part) => part.trim());
                        return (
                          <div
                            key={idx}
                            className="grid grid-cols-2 gap-x-3"
                            style={{
                              fontSize: `${Math.max(8, Math.round(s.fontSize * 0.85))}px`,
                              lineHeight: 1.45,
                              opacity: 0.94,
                            }}
                          >
                            <div className="truncate">{renderTextWithClickablePhones(leftCol)}</div>
                            <div className="truncate">{renderTextWithClickablePhones(rightCol)}</div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    grp.lines.map((line, idx) => (
                      <div
                        key={idx}
                        style={{
                          fontSize: `${Math.max(9, Math.round(s.fontSize * 0.88))}px`,
                          opacity: 0.93,
                        }}
                      >
                        {renderTextWithClickablePhones(line)}
                      </div>
                    ))
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'venue': {
        const directionsUrl = buildGoogleMapsDirectionsUrl(
          `${block.venueName || ''} ${block.venueAddress || ''}`.trim(),
          block.venueMapUrl,
        );
        return (
          <div style={commonTextStyle}>
            {block.venueHeading && (
              <div
                style={{
                  fontSize: `${Math.round(s.fontSize * 1.18)}px`,
                  fontWeight: 700,
                  color: isDark ? '#F6E3A8' : '#6B111F',
                  marginBottom: 6,
                }}
              >
                {block.venueHeading}
              </div>
            )}
            {block.venueName && (
              <div style={{ fontWeight: 700, fontSize: `${Math.round(s.fontSize * 1.08)}px` }}>
                {block.venueName}
              </div>
            )}
            {block.venueAddress && (
              <div style={{ fontSize: `${Math.max(10, Math.round(s.fontSize * 0.88))}px`, marginTop: 2 }}>
                {block.venueAddress}
              </div>
            )}
            {block.venueDateTime && (
              <div
                style={{
                  fontWeight: 600,
                  fontSize: `${Math.max(10, Math.round(s.fontSize * 0.9))}px`,
                  marginTop: 4,
                  color: isDark ? '#F6E3A8' : '#8A1C39',
                }}
              >
                {block.venueDateTime}
              </div>
            )}
            {block.venuePhone && (
              <div style={{ fontSize: `${Math.max(10, Math.round(s.fontSize * 0.86))}px`, marginTop: 4 }}>
                {renderTextWithClickablePhones(block.venuePhone)}
              </div>
            )}
            {block.venueNote && (
              <div style={{ fontSize: `${Math.max(10, Math.round(s.fontSize * 0.84))}px`, marginTop: 4, opacity: 0.85 }}>
                {renderTextWithClickablePhones(block.venueNote)}
              </div>
            )}
            {directionsUrl && (
              <div style={{ marginTop: 7 }}>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  data-pdf-link={directionsUrl}
                  onClick={(e) => {
                    if (interactive) e.preventDefault();
                  }}
                  style={{
                    display: 'inline-block',
                    fontSize: `${Math.max(10, Math.round(s.fontSize * 0.82))}px`,
                    fontWeight: 700,
                    color: isDark ? '#F6E3A8' : '#7A1626',
                    border: `1px solid ${isDark ? '#D4AF37' : '#92691B'}`,
                    backgroundColor: isDark ? 'rgba(212,175,55,0.14)' : 'rgba(138,28,57,0.08)',
                    borderRadius: '999px',
                    padding: '3px 10px',
                    textDecoration: 'none',
                  }}
                >
                  📍 નકશામાં દિશા જુઓ (Google Maps Directions)
                </a>
              </div>
            )}
          </div>
        );
      }

      case 'badge':
        return (
          <div style={commonTextStyle}>
            {block.badgeTop && (
              <div style={{ fontSize: `${Math.max(9, Math.round(s.fontSize * 0.78))}px`, opacity: 0.9 }}>
                {block.badgeTop}
              </div>
            )}
            {block.badgeMain && (
              <div style={{ fontSize: `${Math.round(s.fontSize * 1.18)}px`, fontWeight: 700, margin: '2px 0' }}>
                {block.badgeMain}
              </div>
            )}
            {block.badgeBottom && (
              <div style={{ fontSize: `${Math.max(9, Math.round(s.fontSize * 0.78))}px`, opacity: 0.88 }}>
                {block.badgeBottom}
              </div>
            )}
          </div>
        );

      case 'image':
        return block.imageDataUrl ? (
          <div className="flex justify-center">
            <img
              src={block.imageDataUrl}
              alt={block.label}
              style={{
                height: block.motifSize ? `${block.motifSize}px` : '152px',
                width: 'auto',
              }}
              className="max-w-full object-contain"
            />
          </div>
        ) : (
          <div className="rounded border border-dashed border-gold-500/50 py-4 text-center text-xs opacity-70">
            છબી ઉમેરો (Upload Image/QR)
          </div>
        );
    }
  };

  return (
    <div
      style={{
        width: widthPx * scale,
        height: heightPx * scale,
      }}
      className="relative shrink-0 select-none"
    >
      <div
        ref={setRefs}
        onClick={() => interactive && onSelectBlock?.(null)}
        style={{
          width: widthPx,
          height: heightPx,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          ...bgStyle,
        }}
        className="kankotri-print-page relative overflow-hidden rounded-md shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
      >
        {/* Subtle Bandhani dots overlay */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${accentHex}22 1px, transparent 1px)`,
            backgroundSize: '22px 22px',
          }}
        />

        {/* Ornate Page Frame */}
        <PageBorderOverlay
          borderStyle={page.borderStyle}
          accentHex={accentHex}
          paperFormat={resolvedFormat}
        />

        {/* Non-print placement label inside the Ganesha Cutout Hole */}
        {page.borderStyle === 'envelope-gold-window' && interactive && showGuides && (
          <div
            style={
              resolvedFormat === 'envelope-with-flap'
                ? { left: '28.5%', top: '50.4%', width: '24.7%', height: '15.3%' }
                : { left: '28.5%', top: '40.1%', width: '24.7%', height: '18.5%' }
            }
            className="no-print pointer-events-none absolute z-10 flex flex-col items-center justify-center rounded border border-dashed border-maroon-700/35 px-2 text-center"
          >
            <span className="font-gujaratiSerif text-[11px] font-bold text-maroon-800/75">
              શ્રી ગણેશજી મૂર્તિ સ્થાન
            </span>
            <span className="mt-0.5 text-[9px] font-medium text-maroon-800/60">
              Plastic Ganesha Idol Only (Keep Clear)
            </span>
          </div>
        )}

        {/* Alignment Guides during drag */}
        {interactive && showGuides && snapGuideX !== null && (
          <div
            className="pointer-events-none absolute top-0 bottom-0 z-50 w-px bg-amber-400/90"
            style={{ left: `${snapGuideX}%` }}
          />
        )}
        {interactive && showGuides && snapGuideY !== null && (
          <div
            className="pointer-events-none absolute left-0 right-0 z-50 h-px bg-amber-400/90"
            style={{ top: `${snapGuideY}%` }}
          />
        )}

        {/* Positioned Kankotri Blocks */}
        {[...page.blocks]
          .sort((a, b) => a.zIndex - b.zIndex)
          .map((block) => {
            const isSelected = interactive && selectedBlockId === block.id;
            return (
              <div
                key={block.id}
                onPointerDown={(e) => handleDragStart(e, block)}
                onClick={(e) => {
                  if (!interactive) return;
                  e.stopPropagation();
                  onSelectBlock?.(block.id);
                }}
                style={{
                  position: 'absolute',
                  left: `${block.x}%`,
                  top: `${block.y}%`,
                  width: `${block.width}%`,
                  zIndex: block.zIndex,
                  backgroundColor: block.style.backgroundColor,
                  border:
                    block.style.borderColor !== 'transparent'
                      ? `1.5px solid ${block.style.borderColor}`
                      : 'none',
                  borderRadius: `${block.style.borderRadius}px`,
                  padding: `${block.style.padding}px`,
                  opacity: block.style.opacity,
                  transform: block.style.rotation
                    ? `rotate(${block.style.rotation}deg)`
                    : undefined,
                  transformOrigin: 'center center',
                  cursor: interactive ? 'grab' : 'default',
                  outline: isSelected
                    ? '2px dashed #f59e0b'
                    : interactive
                      ? '1px solid transparent'
                      : 'none',
                  outlineOffset: '3px',
                }}
                className={
                  interactive
                    ? 'group transition-shadow hover:outline hover:outline-1 hover:outline-amber-400/50'
                    : ''
                }
              >
                {renderBlockContent(block)}

                {isSelected && (
                  <>
                    <div className="no-print pointer-events-none -top-5 left-0 absolute whitespace-nowrap rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-semibold text-maroon-950 shadow">
                      {block.label} • {block.x}%, {block.y}%
                    </div>
                    {/* Width resize handle */}
                    <div
                      onPointerDown={(e) => handleResizeStart(e, block)}
                      title="Drag horizontally to resize width"
                      className="no-print absolute -right-2 top-1/2 h-5 w-3 -translate-y-1/2 cursor-ew-resize rounded-sm border border-maroon-950 bg-amber-400 shadow"
                    />
                  </>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
};
