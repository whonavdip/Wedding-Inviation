export type PaperFormat =
  | 'envelope-with-flap'
  | 'envelope-9x12'
  | 'sheet-8.5x12'
  | 'spread-17x12'
  | 'a5'
  | '5x7'
  | 'a4';

export type PageBackground =
  | 'parchment'
  | 'maroon'
  | 'ivory'
  | 'gold-wash'
  | 'emerald'
  | 'sapphire'
  | 'rani-pink'
  | 'saffron'
  | 'lotus-blush'
  | 'custom';

export type BorderStyle =
  | 'envelope-gold-window'
  | 'editorial-classic'
  | 'rajwadi-arch'
  | 'bandhani-corners'
  | 'mandala-frame'
  | 'double-zari'
  | 'minimal';

export type MotifKind =
  | 'ganesha'
  | 'ganesha-ornate'
  | 'kalash-swastik'
  | 'om-crest'
  | 'shree-crest'
  | 'mandap-arch'
  | 'peacock-divider'
  | 'diya-lamp'
  | 'floral-toran'
  | 'lotus-crest'
  | 'dhol-shehnai'
  | 'palanquin-car'
  | 'hast-melap'
  | 'haldi-kalash'
  | 'dandiya-garba'
  | 'feast-thali';

export type BlockType =
  | 'mantra'
  | 'motif'
  | 'couple'
  | 'text'
  | 'events'
  | 'family'
  | 'venue'
  | 'badge'
  | 'image';

export type GujaratiFont =
  | 'Shrikhand'
  | 'Mogra'
  | 'Farsan'
  | 'Kumar One'
  | 'Kumar One Outline'
  | 'Rasa'
  | 'Baloo Bhai 2'
  | 'Hind Vadodara'
  | 'Noto Serif Gujarati'
  | 'Noto Sans Gujarati'
  | 'Anek Gujarati';

export interface BlockStyle {
  fontFamily: GujaratiFont;
  fontSize: number; // px relative to base 560px wide canvas
  color: string;
  textAlign: 'left' | 'center' | 'right';
  fontWeight: '400' | '500' | '600' | '700';
  lineHeight: number;
  backgroundColor: string; // 'transparent' or hex/rgba
  borderColor: string; // 'transparent' or hex
  borderRadius: number;
  padding: number;
  opacity: number;
  rotation?: number; // degrees, e.g. -90 for vertical closing flap text
}

export interface KankotriBlock {
  id: string;
  type: BlockType;
  label: string;
  // Spatial placement in % of page dimensions (where to place what)
  x: number; // left % (0 - 95)
  y: number; // top % (0 - 95)
  width: number; // width % (10 - 96)
  zIndex: number;
  style: BlockStyle;
  // Type-specific content
  text?: string;
  subText?: string;
  leftSubText?: string;
  rightSubText?: string;
  motifKind?: MotifKind;
  motifSize?: number; // px height
  customImageUrl?: string; // Custom Ganesha / Kalash / Emblem image uploaded by user
  imageShape?: 'none' | 'circle' | 'arch' | 'rounded';
  imageDataUrl?: string;
  // Couple block extras
  groomLine?: string;
  groomParentsLine?: string;
  connectorLine?: string;
  brideLine?: string;
  brideParentsLine?: string;
  // Events block extras
  eventsHeading?: string;
  eventIds?: string[]; // empty or undefined = show all, or subset IDs
  columns?: 1 | 2 | 3;
  // Family / Tahuko extras
  familyHeading?: string;
  familyLayout?: 'stacked' | 'paired-2col';
  familyGroups?: Array<{
    id: string;
    title: string; // e.g., નિમંત્રક, દર્શનાભિલાષી, ટહુકો
    lines: string[];
  }>;
  // Venue block extras
  venueHeading?: string;
  venueName?: string;
  venueAddress?: string;
  venueDateTime?: string;
  venueMapUrl?: string; // Google Maps directions URL (or auto-built from venueName + venueAddress)
  venuePhone?: string; // Tap-to-call phone number
  venueNote?: string;
  // Badge block extras
  badgeTop?: string;
  badgeMain?: string;
  badgeBottom?: string;
}

export interface KankotriPage {
  id: string;
  title: string; // e.g. 'મુખપૃષ્ઠ (Cover)'
  pageFormat?: PaperFormat;
  background: PageBackground;
  customBgColor?: string;
  customAccentColor?: string;
  borderStyle: BorderStyle;
  blocks: KankotriBlock[];
}

export interface WeddingEvent {
  id: string;
  titleEn: string;
  titleGu: string;
  dateEn: string;
  dateGu: string;
  timeEn: string;
  timeGu: string;
  venueEn: string;
  venueGu: string;
  mapUrl?: string;
  dressCodeEn: string;
  descriptionEn: string;
  iconKind?: 'ganesha' | 'haldi' | 'garba' | 'jaan' | 'hast-melap' | 'reception' | 'feast';
  isReception: boolean;
}

export interface CoupleInfo {
  groomFirstEn: string;
  groomFullEn: string;
  groomParentsEn: string;
  groomPrefixGu: string;
  groomNameGu: string;
  groomParentsGu: string;
  brideFirstEn: string;
  brideFullEn: string;
  brideParentsEn: string;
  bridePrefixGu: string;
  brideNameGu: string;
  brideParentsGu: string;
  familyTaglineEn: string;
  familyTaglineGu: string;
  monogram: string;
}

export interface ReceptionDetails {
  headlineEn: string;
  subtitleEn: string;
  isoDateTime: string; // e.g. '2027-02-14T19:30:00+05:30'
  dateDisplayEn: string;
  timeDisplayEn: string;
  venueNameEn: string;
  venueAddressEn: string;
  mapUrl: string;
  dressCodeEn: string;
  diningNoteEn: string;
  rsvpContactsEn: Array<{ name: string; relation: string; phone: string }>;
  hostsEn: string[];
  blessingsQuoteEn: string;
}

export interface PreweddingPhoto {
  id: string;
  url: string;
  title: string;
  caption: string;
  location: string;
  frameStyle: 'arch' | 'oval' | 'panoramic' | 'keepsake';
}

export interface EveningHighlight {
  id: string;
  time: string;
  title: string;
  description: string;
  icon: 'music' | 'crown' | 'utensils' | 'sparkles';
}

export interface ReceptionSectionsConfig {
  showCouple: boolean;
  showDateReveal: boolean;
  showGallery: boolean;
  showEvening: boolean;
  showVenue: boolean;
  showRsvp: boolean;
}

export interface RsvpSubmission {
  id: string;
  guestName: string;
  guestsCount: number;
  attending: 'yes' | 'no';
  message: string;
  createdAt: string;
}

export interface ReceptionJsonBundle {
  updatedAt: string;
  couple: CoupleInfo;
  reception: ReceptionDetails;
  preweddingPhotos: PreweddingPhoto[];
  eveningHighlights?: EveningHighlight[];
  sections?: Partial<ReceptionSectionsConfig>;
}

export interface InvitationData {
  version: number;
  updatedAt?: string;
  paperFormat: PaperFormat;
  couple: CoupleInfo;
  events: WeddingEvent[];
  reception: ReceptionDetails;
  preweddingPhotos: PreweddingPhoto[];
  eveningHighlights: EveningHighlight[];
  sections: ReceptionSectionsConfig;
  pages: KankotriPage[];
  rsvps: RsvpSubmission[];
}
