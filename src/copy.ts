// English catalogue. Stable indices are also used by the share format.
export const flora = `Rose|Love|d76378|0
Garden rose|Grace|f4a6ab|0
Peony|Prosperity|f999ac|0
Tulip|Affection|ff9f98|0
Lily|Purity|fff7de|0
Ranunculus|Charm|ffbf94|0
Anemone|Anticipation|fff9f2|0
Daisy|Innocence|fffcf0|0
Sunflower|Loyalty|ffbf30|0
Hydrangea|Gratitude|91b6e8|0
Orchid|Elegance|e9a0d4|0
Carnation|Devotion|ed6f89|0
Lisianthus|Appreciation|d3a9df|0
Dahlia|Dignity|cb4265|0
Camellia|Admiration|ec7184|0
Lavender|Calm|9672c2|1
Baby’s breath|Everlasting love|fff9ef|1
Lily of the valley|Return of happiness|fff9ee|1
Cherry blossom|Renewal|ffc1cf|1
Cosmos|Harmony|f788b3|1
Sweet pea|Thank you|efa1cf|1
Forget-me-not|Remembrance|81b3ef|1
Lilac|First love|b597dc|1
Jasmine|Grace and beauty|fffce4|1
Bluebell|Humility|8190ec|1
Pansy|Thoughtfulness|976ac9|1
Magnolia|Dignity|f8d3d7|2
Iris|Wisdom|8270cd|2
Gardenia|Secret love|fff6d7|2
Calla lily|Beauty|fff6ec|2
Chrysanthemum|Longevity|ffbf45|2
Poppy|Remembrance|ed553c|2
Hibiscus|Delicate beauty|ec5874|2
Lotus|Serenity|ffb1c5|2
Frangipani|New beginnings|fff3d9|2
Zinnia|Friendship|ff8861|2
Marigold|Warmth|ff971a|2
Daffodil|New start|ffdf68|2
Hyacinth|Sincerity|94a7df|3
Gladiolus|Strength|f68087|3
Snapdragon|Graciousness|ffbb5f|3
Delphinium|Joy|7b9ae0|3
Stock|Contentment|f2adcb|3
Wisteria|Welcome|ad92d4|3
Eucalyptus|Protection|86a795|4
Fern|Sincerity|749358|4
Ivy|Fidelity|648054|4
Ruscus|Endurance|66854e|4
Olive|Peace|96a379|4
Monstera leaf|Abundance|4e805d|4
Pampas|Freedom|e0bf97|4
Pearls|Wisdom|fff7eb|5
Butterflies|Transformation|efa79f|5
Mini bows|Affection|bc5365|5
Sparkles|Joy|e6ad4e|5
Feathers|Freedom|c4d8df|5
Cherries|Sweetness|a32138|5
Pearl string|Devotion|fff3e2|5`
  .split('\n')
  .map((row) => {
    const [name, meaning, c, g] = row.split('|')
    return { name, meaning, c: '#' + c, g: +g }
  })
export const nav = ['Create', 'Templates', 'My Bouquets', 'Flower Language', 'How It Works','Asset Studio'],
  routes = ['/create', '/templates', '/saved', '/flowers', '/guide','/studio']
export const steps = ['Flowers', 'Wrap & Ribbon', 'Postcard', 'Envelope', 'Send']
export const how = [
  ['Pick', 'Choose the flowers that say it best.'],
  ['Wrap', 'Fold the paper and tie a bow.'],
  ['Write', 'Tuck a personal note inside.'],
  ['Send', 'Share a link or save an image.'],
]
export const guide = [
  [
    'How do I save my work?',
    'Your draft saves automatically in this browser. Use Save to keep a named copy in My Bouquets. Clearing browser data removes these designs. Download an image for a lasting keepsake.',
  ],
  [
    'How do I send a bouquet?',
    'On Send, copy the link or use your device’s share menu. The link contains a copy of your gift. Later edits won’t change it. If a messaging app cuts a long link short, send the story image instead.',
  ],
  [
    'Who can read my card?',
    'Anyone with the link can open it. A regular gift link contains the design. Saving to the cloud or making a short link uploads a copy including your message. Photos stay on your device.',
  ],
  [
    'Can I use my keyboard?',
    'Arrow keys move a stem by one pixel. Hold Shift for ten. Delete removes it. Ctrl or ⌘ with D duplicates, Z undoes, and Shift + Z redoes. Escape clears the selection or closes a menu.',
  ],
  [
    'How can I move a flower?',
    'Tap to add, or drag a bloom from the library. Drag a flower to move it. Pinch or twist the flower to resize or turn it. In 3D, drag the background to orbit and pinch it to zoom. Hold or right-click for more actions. Layers lets you select, reorder and move stems without dragging.',
  ],
]
export const tips = [
  'Pick a bloom or try Surprise me. Each new stem finds a spot in the bouquet.',
  'Tap a flower to adjust it. Drag the flower to move it. Drag the background to turn the 3D view.',
  'Jump to any step to wrap, write and seal your gift. Send has your link and downloads.',
]
export const groups = [
  'All',
  'Classics',
  'Delicate',
  'Statement',
  'Tall & Trailing',
  'Greenery',
  'Accents',
  'Favorites',
]
export const occasions = [
  'Romance',
  'Birthday',
  'Anniversary',
  'Thank you',
  'Wedding',
  'Friendship',
  'Graduation',
  'Just because',
  'Apology',
]
export const ideas = [
  [
    'You make even the walk home feel like a first date.',
    'I still smile when your name lights up my phone.',
    'Of all the places I could be, I’d pick beside you.',
  ],
  [
    'Another year of you making the world more beautiful. Happy birthday!',
    'Here’s to a year full of good surprises and very long lunches.',
    'I wish I could bring you breakfast and these flowers in person.',
  ],
  [
    'I love the little life we’ve made together. Happy anniversary.',
    'My favorite days are still the ordinary ones with you.',
    'One more year, a hundred little memories, and so much ahead of us.',
  ],
  [
    'You showed up when I needed it most. Thank you.',
    'A small garden for your enormous kindness.',
    'I keep thinking about what you did for me. It meant so much.',
  ],
  [
    'Wishing you a home full of laughter and flowers on the table.',
    'Here’s to a lifetime of choosing each other.',
    'What a joy to see you two begin this chapter.',
  ],
  [
    'I’m so glad we found each other.',
    'Saving you a seat and a very long catch-up.',
    'You make the hard days lighter and the good ones unforgettable.',
  ],
  [
    'You did it! I’m so proud of the work behind this moment.',
    'May the next door open onto something wonderful.',
    'Take a moment to see how far you’ve come. Congratulations!',
  ],
  [
    'I saw these colors and thought of you.',
    'A little something to brighten your afternoon.',
    'No occasion. Just glad you’re here.',
  ],
  [
    'I’m sorry I hurt you. I’m ready to listen whenever you are.',
    'I wish I had handled things differently. You deserved better.',
    'I’m sorry. I’ll give you time and do better.',
  ],
]
export const colors = ['Pink', 'Blue', 'Red', 'Yellow', 'White', 'Purple', 'Green', 'Orange']
export const palette = [
  '#ee97ad',
  '#91b6e8',
  '#b62c49',
  '#ffcf52',
  '#fff9e8',
  '#b398da',
  '#94ab84',
  '#ff985e',
]
export const hydra = [
  '#9abfe9',
  '#8f9bea',
  '#c5a2de',
  '#f3bec9',
  '#df738b',
  '#fff9e4',
  '#a7ba98',
  '#862340',
]
export const fonts = [
  'Cormorant Garamond',
  'EB Garamond',
  'Pinyon Script',
  'Dancing Script',
  'Courier Prime',
  'Caveat',
]
export const wrapTabs = ['Wrap', 'Ribbon', 'Bow', 'Charm', 'Tag']
export const shapes = [
  'Cone',
  'Fan',
  'Round',
  'Box',
  'Hat box',
  'Basket',
  'Glass vase',
  'Ceramic vase',
  'None',
]
export const materials = ['Kraft', 'Tissue', 'Lace', 'Organza', 'Newsprint', 'Satin paper']
export const patterns = ['Plain', 'Gingham', 'Stripes', 'Polka dot', 'Toile floral', 'Hearts']
export const edges = ['Straight', 'Scalloped', 'Ruffled', 'Lace']
export const ribbons = [
  'Satin',
  'Velvet',
  'Lace',
  'Grosgrain',
  'Twine',
  'Pearl string',
  'Gingham',
  'Double ribbon',
]
export const bows = ['Classic', 'Double', 'Long-tail', 'Rosette', 'Simple knot', 'None']
export const charms = ['None', 'Heart', 'Locket', 'Key', 'Pearl drop', 'Cherry', 'Initial']
export const tags = ['None', 'Gift tag', 'Oval', 'Heart', 'Rectangle']
export const layouts = ['Classic letter', 'Polaroid', 'Vintage postcard', 'Love note', 'Minimal']
export const borders = ['None', 'Double line', 'Scalloped', 'Lace', 'Floral frame', 'Ribbon corner']
export const sizes = ['Portrait', 'Landscape', 'Square', 'Folded']
export const actions = [
  'Duplicate',
  'Flip',
  'Move closer',
  'Move farther',
  'Lock',
  'Delete',
  'Copy style',
  'Paste style',
  'Closest',
  'Farthest',
]
export const recipes: [string, number, number, number[], string[], string, string][] = [
  [
    'Blush Romance',
    0,
    0,
    [0, 2, 1, 7, 0, 2],
    ['#e98292', '#ffc2cf', '#fff2db', '#fffaf0'],
    '#f6d6ce',
    '#b33a58',
  ],
  [
    'Blue Hydrangea Morning',
    3,
    1,
    [9, 7, 9, 22, 9, 7],
    ['#93bae9', '#fffaee', '#a9abe9', '#769cd3'],
    '#c9ddea',
    '#6485ad',
  ],
  [
    'Cherry Valentine',
    0,
    2,
    [0, 14, 5, 0, 0, 11],
    ['#ab1335', '#d83954', '#ff8796', '#910626'],
    '#f3beb8',
    '#921533',
  ],
  [
    'Butter Sunshine',
    1,
    3,
    [8, 7, 37, 8, 7, 5],
    ['#ffbe28', '#fff9ed', '#ffe36a', '#ffbd21'],
    '#ffeabc',
    '#dd8e31',
  ],
  ['White Vows', 4, 4, [28, 4, 1, 16, 2, 28], ['#fff6dc', '#fffef3', '#fff5dd'], '#f9eed7', '#879673'],
  [
    'Lilac Dream',
    2,
    5,
    [22, 12, 9, 15, 1, 19],
    ['#a685da', '#d3a5de', '#aa9adf', '#a688cb'],
    '#e5d8ee',
    '#9976af',
  ],
  [
    'Graduation Gold',
    6,
    3,
    [37, 8, 35, 7, 8, 13],
    ['#ffcb36', '#ffb827', '#ffc577', '#fff4d7'],
    '#f3d099',
    '#2d4955',
  ],
  [
    'Sage Garden',
    7,
    6,
    [44, 6, 48, 28, 9, 47],
    ['#83a896', '#fff9f0', '#809675', '#fffbea', '#b8cb9c'],
    '#ced9bd',
    '#648163',
  ],
  [
    'Pink Peony Letter',
    1,
    0,
    [2, 2, 18, 2, 11, 2],
    ['#ffb3c1', '#ed8099', '#ffc9ce'],
    '#f4d4d7',
    '#bc5975',
  ],
  [
    'Midnight Iris',
    2,
    5,
    [27, 6, 27, 41, 27, 6],
    ['#6454ad', '#f9e9eb', '#7675ca', '#444d96'],
    '#999bc7',
    '#48416c',
  ],
  [
    'Wildflower Picnic',
    5,
    7,
    [19, 7, 31, 21, 35, 7],
    ['#fc9aae', '#fffde7', '#f56439', '#84ade7', '#ffab46', '#fffbe5'],
    '#f1d9ac',
    '#d35747',
  ],
  [
    'Little Sorry',
    8,
    1,
    [21, 3, 9, 21, 3, 16],
    ['#76a5e1', '#fff5e5', '#afc5ec', '#8da9de', '#ffd1dc', '#fffaeb'],
    '#dae5ee',
    '#7995a8',
  ],
]

export const en = {
  maisonFleur: 'Maison Fleur',
  pauseMusic: 'Pause music',
  playMusic: 'Play music',
  help: 'Help',
  menu: 'Menu',
  replayTips: 'Replay tips',
  guideFrequentlyAskedQuestions: 'Guide & frequently asked questions',
  sendFlowers: 'Send flowers',
  thatNeverWilt: 'that never wilt',
  arrangeADigitalBouquetAddA: 'Arrange a digital bouquet, add a handwritten note,',
  andSendItWithLove: 'and send it with love.',
  createABouquet: 'Create a bouquet',
  browseTemplates: 'Browse templates',
  pickYourFlowers: 'Pick your flowers',
  makeItYours: 'Make it yours',
  sendWithLove: 'Send with love',
  skip: 'Skip',
  startCreating: 'Start creating',
  next: 'Next',
  layers: 'Layers',
  horizontal: 'Horizontal',
  vertical: 'Vertical',
  pickABloomToStartA: 'Pick a bloom to start a layer.',
  bringForward: 'Move closer',
  sendBack: 'Move farther',
  unlock: 'Unlock',
  lock: 'Lock',
  flowers: 'Flowers',
  customize: 'Customize',
  wrapRibbon: 'Wrap & Ribbon',
  details: 'Details',
  write: 'Write',
  cardExtras: 'Card & extras',
  envelope: 'Envelope',
  seal: 'Seal',
  share: 'Share',
  downloads: 'Downloads',
  aFreshArrangementUndoToGo: 'A fresh arrangement. Undo to go back.',
  closePanel: 'Close panel',
  expand: 'Expand',
  collapse: 'Collapse',
  undo: 'Undo',
  redo: 'Redo',
  autoArrange: 'Auto-arrange',
  surpriseMe: 'Surprise me',
  background: 'Background',
  zoomOut: 'Zoom out',
  resetZoom: 'Reset zoom',
  zoomIn: 'Zoom in',
  preview: 'Preview',
  save: 'Save',
  reset: 'Reset',
  resetThisDesignYouCanUndo: 'Reset this design? You can undo the reset.',
  backFlipToFront: 'Back · Flip to front',
  frontFlipToBack: 'Front · Flip to back',
  playUnwrapping: 'Play unwrapping',
  back: 'Back',
  send: 'Send',
  sendYourBouquet: 'Send your bouquet',
  backgroundColor: 'Background color',
  bouquetOf: 'Bouquet of ',
  noFlowersYet: 'no flowers yet',
  pickYourFirstBloom: 'Pick your first bloom',
  imageDownloaded: 'Image downloaded',
  theImageCouldNotBeCreated: 'The image could not be created. Try a smaller photo.',
  photosStayOnThisDeviceAnd: 'Photos stay on this device and will be left out of your link. Continue?',
  linkCopied: 'Link copied',
  anyoneWithThisLinkCanRead: 'Anyone with this link can read your message.',
  photosAreExcludedFromLinks: 'Photos are excluded from links.',
  localPreviewLinksWorkHereOnly:
    'Local preview links work here only. For a link that works on other devices, host the site first. You can send a PNG now.',
  copyLink: 'Copy link',
  copyThisLink: 'Copy this link',
  showQRCode: 'Show QR code',
  theDrawingIsTooDetailedFor: 'The drawing is too detailed for a link. Download the story image instead.',
  aLittleSomethingForYou: 'A little something for you',
  withLove: 'With love',
  openSeal: 'Open seal',
  tapTheSealToOpen: 'Tap the seal to open',
  front: 'Front',
  replay: 'Replay',
  download: 'Download',
  sendOneBack: 'Send one back',
  thisLinkLostAFewPetals: 'This link lost a few petals',
  askTheSenderToCopyThe: 'Ask the sender to copy the full link again.',
  visitMaisonFleur: 'Visit Maison Fleur',
  keepACopy: 'Keep a copy',
  downloadBouquetPNG: 'Download bouquet PNG',
  downloadPostcardPNG: 'Download postcard PNG',
  postcardBackPNG: 'Postcard back PNG',
  downloadBothAsAStoryImage: 'Download both as a story image',
  text10801920Pixels: '1080 × 1920 pixels',
  saveToMyBouquets: 'Save to My Bouquets',
  startANewBouquetUnsavedChanges: 'Start a new bouquet? Unsaved changes will be cleared.',
  startNew: 'Start new',
  readyToSend: 'Ready to send',
  yourBouquetIsEmptyAddA: 'Your bouquet is empty. Add a flower?',
  yourMessageIsTooLongEdit: 'Your message is too long. Edit the postcard before sending.',
  bouquetName: 'Bouquet name',
  anArrangementOfBlushPeoniesCream:
    'An arrangement of blush peonies, cream garden roses, cherry roses and daisies tied with a satin bow',
  forYou: 'For you',
  myBouquet: 'My bouquet',
  paris: 'Paris',
  storageUnavailableDownloadAnImageOr: 'Storage unavailable. Download an image or free up browser space.',
  text40StemsAlreadyRemoveAStem: '40 stems already. Remove a stem to add another.',
  saved: 'Saved',
  howItWorks: 'How it works',
  useThisTemplateInPlaceOf:
    'Use this template in place of your current draft? Saved bouquets will stay in My Bouquets.',
  use: 'Use ',
  useThis: 'Use this',
  featuredTemplates: 'Featured templates',
  previousTemplates: 'Previous templates',
  nextTemplates: 'Next templates',
  allTemplates: 'All templates',
  flowersForEveryOccasion: 'Flowers for every occasion',
  templates: 'Templates',
  pickAStartingPointEveryFlower: 'Pick a starting point. Every flower, fold and word is yours to change.',
  occasion: 'Occasion',
  allOccasions: 'All occasions',
  color: 'Color',
  allColors: 'All colors',
  noMatchingArrangements: 'No matching arrangements.',
  clearFilters: 'Clear filters',
  flowerLanguage: 'Flower Language',
  explorePopularTraditionalMeaningsFromAffection:
    'Explore popular traditional meanings, from affection to everlasting love.',
  searchByFlowerOrMeaning: 'Search by flower or meaning',
  availableColors: 'Available colors',
  addToBouquet: 'Add to bouquet',
  noMatchingFlowersTryADifferent: 'No matching flowers. Try a different meaning.',
  myBouquets: 'My Bouquets',
  yourVaseIsWaiting: 'Your vase is waiting',
  openThisSavedDesignInPlace: 'Open this saved design in place of the current draft?',
  edit: 'Edit',
  rename: 'Rename',
  duplicate: 'Duplicate',
  copy: ' copy',
  delete: 'Delete',
  deleteThisSavedBouquet: 'Delete this saved bouquet?',
  helpfulDetails: 'Helpful details',
  text40Stems: '/ 40 stems',
  findABloom: 'Find a bloom',
  collection: 'Collection',
  filterByColor: 'Filter by color',
  add: 'Add ',
  favorite: 'Favorite ',
  tapAHeartToKeepA: 'Tap a heart to keep a favorite here.',
  noFlowersMatchTryAnotherColor: 'No flowers match. Try another color or name.',
  selectAStemToChangeIts: 'Select a stem to change its colors, shape and size.',
  variety: 'Variety',
  mophead: 'Mophead',
  lacecap: 'Lacecap',
  panicle: 'Panicle',
  oakleaf: 'Oakleaf',
  classic: 'Classic',
  garden: 'Garden',
  wild: 'Wild',
  bloom: 'Bloom',
  bud: 'Bud',
  half: 'Half',
  full: 'Full',
  petalColor: 'Petal color',
  colorBlend: 'Color blend',
  single: 'Single',
  twoTone: 'Two-tone',
  gradient: 'Gradient',
  secondTone: 'Second tone',
  headSize: 'Head size',
  floretDensity: 'Floret density',
  size: 'Size (%)',
  rotation: 'Rotation (°)',
  artStyle: 'Art style',
  watercolor: 'Watercolor',
  lineArt: 'Line art',
  paperCraft: 'Paper craft',
  centerColor: 'Center color',
  stemColor: 'Stem color',
  stemLength: 'Stem length',
  stemCurve: 'Stem curve',
  opacity: 'Opacity (%)',
  colorsApplied: 'Colors applied',
  applyColorToAllOfThis: 'Apply color to all of this flower',
  details180: 'details',
  wrapping: 'Wrapping',
  shape: 'Shape',
  material: 'Material',
  outerPaper: 'Outer paper',
  innerPaper: 'Inner paper',
  ribbonType: 'Ribbon type',
  ribbonColor: 'Ribbon color',
  secondColor: 'Second color',
  bowStyle: 'Bow style',
  bowColor: 'Bow color',
  charm: 'Charm',
  initial: 'Initial',
  tagMessage: 'Tag message',
  pattern: 'Pattern',
  patternColor: 'Pattern color',
  patternScale: 'Pattern scale',
  edge: 'Edge',
  wrapSize: 'Wrap size',
  width: 'Width',
  verticalPosition: 'Vertical position',
  tilt: 'Tilt',
  tailLength: 'Tail length',
  tailCurve: 'Tail curve',
  bowSize: 'Bow size',
  metal: 'Metal',
  gold: 'Gold',
  silver: 'Silver',
  roseGold: 'Rose gold',
  tagColor: 'Tag color',
  stringColor: 'String color',
  removeADecorationBeforeAddingAnother: 'Remove a decoration before adding another.',
  thisPhotoIsTooLargeChoose: 'This photo is too large. Choose one under 5 MB.',
  couldNotReadThisPhotoTry: 'Could not read this photo. Try a JPEG or PNG.',
  yourNote: 'Your note',
  to: 'To',
  message: 'Message',
  yourNoteIsTooLongShorten: 'Your note is too long. Shorten it or choose a larger card.',
  from: 'From',
  date: 'Date',
  messageIdeas: 'Message ideas',
  font: 'Font',
  inkColor: 'Ink color',
  textSize: 'Text size',
  lineSpacing: 'Line spacing',
  alignment: 'Alignment',
  left: 'Left',
  center: 'Center',
  right: 'Right',
  size229: 'Size',
  layout: 'Layout',
  paperColor: 'Paper color',
  texture: 'Texture',
  smooth: 'Smooth',
  linen: 'Linen',
  cotton: 'Cotton',
  aged: 'Aged',
  border: 'Border',
  decorate: 'Decorate',
  addADecorationThenDragIt: 'Add a decoration, then drag it into place.',
  city: 'City',
  postmarkDate: 'Postmark date',
  decorationSize: 'Decoration size',
  remove: 'Remove',
  draw: 'Draw',
  drawingTool: 'Drawing tool',
  move: 'Move',
  pen: 'Pen',
  eraser: 'Eraser',
  penColor: 'Pen color',
  photos: 'Photos',
  frame: 'Frame',
  polaroid: 'Polaroid',
  oval: 'Oval',
  lace: 'Lace',
  addPhoto: 'Add photo (',
  addPhoto256: 'Add photo',
  photosAppearInYourDownloadsOnly: 'Photos appear in your downloads only. Links omit them.',
  recipientName: 'Recipient name',
  envelopeColor: 'Envelope color',
  liner: 'Liner',
  solid: 'Solid',
  floral: 'Floral',
  gingham: 'Gingham',
  stripes: 'Stripes',
  hearts: 'Hearts',
  flap: 'Flap',
  pointed: 'Pointed',
  rounded: 'Rounded',
  scalloped: 'Scalloped',
  finishingTouches: 'Finishing touches',
  waxSealColor: 'Wax seal color',
  sealSymbol: 'Seal symbol',
  bow: 'Bow',
  rose: 'Rose',
  heart: 'Heart',
  tieWithRibbon: 'Tie with ribbon',
  roseSticker: 'Rose sticker',
  bowSticker: 'Bow sticker',
  heartSticker: 'Heart sticker',
  postageStamp: 'Postage stamp',
  postmark: 'Postmark',
  lipstickKiss: 'Lipstick kiss',
  pressedPetals: 'Pressed petals',
  washiTape: 'Washi tape',
  fleur50: 'FLEUR • 50',
  theDrawingIsFullEraseA: 'The drawing is full. Erase a few strokes first.',
  backOfPostcard: 'Back of postcard',
  postcard: 'Postcard',
  sealedEnvelope: 'Sealed envelope ',
  close: 'Close',
  value: ' value',
  custom: 'Custom ',
  hex: ' hex',
  useASixDigitHexColor: 'Use a six-digit hex color, such as #FFCCAA.',
  moreOptions: 'More options',
  removeAStemBeforeDuplicating: 'Remove a stem before duplicating.',
  styleCopied: 'Style copied',
  copyAFlowerStyleFirst: 'Copy a flower style first.',
  laGazette: 'La Gazette',
  desPTales: 'des pétales',
  joliMatin: 'Joli matin',
  enFleurs: 'en fleurs',
}
