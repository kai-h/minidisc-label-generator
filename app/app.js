const PT_TO_MM = 0.352777778;
const SELPHY_DPI = 300;
const VC500W_DPI = 313;
const mmToPx = (mm, dpi = SELPHY_DPI) => Math.round((mm / 25.4) * dpi);
const POSTCARD_MARGIN = 8;
const POSTCARD_DISC_X = 90;
const POSTCARD_DISC_COLUMN_CENTRES = [37, 111];
// Liene PixCut S1 sticker paper is 101.6 x 177.8 mm with a 100 x 170 mm printing size (Liene tech specs);
// the printable area is taken as centred on the sheet.
const PIXCUT_PRINTABLE = { x: 0.8, y: 3.9, width: 100, height: 170 };
const PIXCUT_GAP = 8;
const BLEED = 2;
const IMAGE_BLEED = 1;
const SPINE_BLEED = 0.5;
const CROP_GAP = 2;
const SPINE_CROP_GAP = 0.8;
const CROP_LEN = 2.5;
const SPINE_CROP_LEN = 1.1;
const CROP_STROKE = 0.5 * PT_TO_MM;
// Dye-sub prints are rasterised at 300 dpi, so marks need a real physical width (0.25 mm is about 3 px) and a dark colour.
const SELPHY_MARK_STROKE = "stroke: #333; stroke-width: 0.25;";
const LAYOUTS = {
  a4: { width: 210, height: 297, copies: null, usesSheetMode: true, suffix: "", scaleCheck: { x: 8, y: 288, width: 50 }, cropMarks: true, markStroke: `stroke: #8f969c; stroke-width: ${CROP_STROKE}; vector-effect: non-scaling-stroke;` },
  "selphy-postcard": { width: 148, height: 100, copies: 1, usesSheetMode: false, suffix: "-selphy-postcard", scaleCheck: { x: 80, y: 94, width: 50 }, cropMarks: true, markStroke: SELPHY_MARK_STROKE },
  "selphy-postcard-discs": { width: 148, height: 100, copies: 2, usesSheetMode: true, suffix: "-selphy-postcard-discs", scaleCheck: { x: 49, y: 94, width: 50 }, cropMarks: true, markStroke: SELPHY_MARK_STROKE },
  "selphy-postcard-3discs": { width: 148, height: 100, copies: 3, usesSheetMode: true, suffix: "-selphy-postcard-3discs", scaleCheck: { x: 80, y: 94, width: 50 }, cropMarks: true, markStroke: SELPHY_MARK_STROKE },
  "selphy-card": { width: 54, height: 86, copies: 1, usesSheetMode: false, suffix: "-selphy-kc-18if", scaleCheck: { x: 2, y: 82, width: 50 }, cropMarks: true, markStroke: SELPHY_MARK_STROKE },
  "pixcut-sticker": { width: 101.6, height: 177.8, copies: 1, usesSheetMode: false, suffix: "-pixcut-s1", scaleCheck: null, cropMarks: false, exactCut: true, transparentPng: true, markStroke: SELPHY_MARK_STROKE },
  "pixcut-sticker-discs": { width: 101.6, height: 177.8, copies: 4, usesSheetMode: true, suffix: "-pixcut-s1-discs", scaleCheck: null, cropMarks: false, exactCut: true, transparentPng: true, markStroke: SELPHY_MARK_STROKE },
  // A 50 mm roll leaves no spare width, so bleed and crop marks are shortened to fit the disc and a vertical spine
  // side by side, and the length is trimmed to the artwork plus its marks. There is no 5 cm scale check, to save media.
  "brother-vc500w": { width: 50, height: 64, copies: 1, usesSheetMode: false, suffix: "-brother-vc-500w", dpi: VC500W_DPI, top: 3, bleed: 1, spineBleed: 0.5, cropGap: 1, cropLen: 1.5, spineCropGap: 0.5, spineCropLen: 1, cropMarks: true, markStroke: SELPHY_MARK_STROKE },
};
const SINGLE_DISC_LAYOUTS = ["selphy-card", "brother-vc500w"];
const J_CARD_SCORE_Y = 5;
const CASE_ROW_GAP = 5;

const labelSizes = {
  disc: { width: 36.7, height: 55.7, chamfer: 1.5 },
  spine: { width: 59, height: 3.5 },
  case: { width: 71, height: 60 },
  jCard: { width: 68, height: 64 },
};

const state = {
  labels: [],
  selectedIndex: 0,
  isSyncingControls: false,
};

const builtInLogos = {
  black: "./assets/minidisc-logo-black.svg",
  white: "./assets/minidisc-logo-white.svg",
};

const pdfFonts = {
  Inter: "./assets/fonts/Inter.ttf",
  "IBM Plex Sans": "./assets/fonts/IBMPlexSans.ttf",
  "Source Sans 3": "./assets/fonts/SourceSans3.ttf",
  "Roboto Condensed": "./assets/fonts/RobotoCondensed.ttf",
  "Work Sans": "./assets/fonts/WorkSans.ttf",
  "Libre Baskerville": "./assets/fonts/LibreBaskerville.ttf",
  "Cormorant Garamond": "./assets/fonts/CormorantGaramond.ttf",
  "Playfair Display": "./assets/fonts/PlayfairDisplay.ttf",
  Spectral: "./assets/fonts/Spectral.ttf",
  "Space Grotesk": "./assets/fonts/SpaceGrotesk.ttf",
  "Bebas Neue": "./assets/fonts/BebasNeue.ttf",
  "Archivo Black": "./assets/fonts/ArchivoBlack.ttf",
  Oswald: "./assets/fonts/Oswald.ttf",
  Staatliches: "./assets/fonts/Staatliches.ttf",
  "Unica One": "./assets/fonts/UnicaOne.ttf",
};

const previewArtwork = [
  {
    disc: "./assets/album-covers/melodic-techno-minimal-album-cover-391x558.png",
    case: "./assets/album-covers/melodic-techno-minimal-album-cover-700x512.png",
  },
  {
    disc: "./assets/album-covers/synthwave-album-cover-391x558.png",
    case: "./assets/album-covers/synthwave-album-cover-700x512.png",
  },
  {
    disc: "./assets/album-covers/alt-singer-songwriter-light-album-cover-391x558.png",
    case: "./assets/album-covers/alt-singer-songwriter-light-album-cover-700x512.png",
  },
  {
    disc: "./assets/album-covers/melodic-techno-light-album-cover-391x558.png",
    case: "./assets/album-covers/melodic-techno-light-album-cover-700x512.png",
  },
  {
    disc: "./assets/album-covers/cyberpunk-city-album-cover-391x558.png",
    case: "./assets/album-covers/cyberpunk-city-album-cover-700x512.png",
  },
  {
    disc: "./assets/album-covers/alt-rock-amp-album-cover-391x558.png",
    case: "./assets/album-covers/alt-rock-amp-album-cover-700x512.png",
  },
];

const previewPalettes = [
  {
    discBg: "#f1e5d3",
    discText: "#172130",
    caseBg: "#111820",
    caseText: "#f5efe4",
    spineBg: "#efe3cf",
    spineText: "#172130",
  },
  {
    discBg: "#17142b",
    discText: "#ffd6f3",
    caseBg: "#120f25",
    caseText: "#fdd7fb",
    spineBg: "#f5d5ef",
    spineText: "#191129",
  },
  {
    discBg: "#efe0c9",
    discText: "#32271d",
    caseBg: "#2b241d",
    caseText: "#f4e7d2",
    spineBg: "#ead9be",
    spineText: "#2b241d",
  },
  {
    discBg: "#dce8e2",
    discText: "#223548",
    caseBg: "#172637",
    caseText: "#ecf2ec",
    spineBg: "#d9e7e0",
    spineText: "#213344",
  },
  {
    discBg: "#1d132d",
    discText: "#ffb5e8",
    caseBg: "#11101f",
    caseText: "#fbd0ee",
    spineBg: "#241331",
    spineText: "#ffcaef",
  },
  {
    discBg: "#d6c0a2",
    discText: "#241f1b",
    caseBg: "#211b17",
    caseText: "#f1dec2",
    spineBg: "#d8bea0",
    spineText: "#241f1b",
  },
];

const controls = {};
document.querySelectorAll("input, select, textarea").forEach((el) => {
  controls[el.id] = el;
});

const LOGO_CONTROL_IDS = new Set(["logo-style", "logo-corner", "logo-disc", "logo-case"]);

const sheetHost = document.getElementById("sheet-host");

const activeLayoutName = () => controls["sheet-layout"].value;
const activeLayout = () => LAYOUTS[activeLayoutName()] || LAYOUTS.a4;
const isSelphy = () => activeLayoutName() !== "a4";
const activeCount = () => activeLayout().copies ?? Number(controls.copies.value);
const layoutSetting = (key, fallback) => activeLayout()[key] ?? fallback;
const layoutDpi = () => layoutSetting("dpi", SELPHY_DPI);

// Exact-cut layouts (PixCut) are kiss-cut to the painted outline by the printer, so labels print at their exact
// size with no bleed for the cut to overshoot into, clipped to the true label outline.
const bleed = () => (activeLayout().exactCut ? 0 : layoutSetting("bleed", BLEED));
const imageBleed = () => (activeLayout().exactCut ? 0 : IMAGE_BLEED);
const spineBleed = () => (activeLayout().exactCut ? 0 : layoutSetting("spineBleed", SPINE_BLEED));
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const fontStack = (labelConfig) => `"${escapeXml(labelConfig.font)}"`;

const defaultLogoSettings = () => ({
  logoStyle: "auto",
  logoCorner: "bottom-right",
  logoDisc: true,
  logoCase: true,
});

function textLines(value) {
  return String(value)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function currentLabelFromControls() {
  return {
    album: controls.album.value,
    albumLine2: controls["album-line2"].value,
    artist: controls.artist.value,
    year: controls.year.value,
    font: controls.font.value,
    discBg: controls["disc-bg"].value,
    discText: controls["disc-text"].value,
    caseBg: controls["case-bg"].value,
    caseText: controls["case-text"].value,
    spineBg: controls["spine-bg"].value,
    spineText: controls["spine-text"].value,
    discLayout: controls["disc-layout"].value,
    caseFormat: controls["case-format"].value,
    caseLayout: controls["case-layout"].value,
    caseTitleBlock: controls["case-title-block"].checked,
    jCardSpineInfo: controls["j-card-spine-info"].checked,
    tracks: textLines(controls.tracks.value),
    spineAuto: controls["spine-auto"].checked,
    spineFreeform: controls["spine-freeform"].value,
    discImage: state.labels[state.selectedIndex]?.discImage || "",
    caseImage: state.labels[state.selectedIndex]?.caseImage || "",
    previewIndex: state.labels[state.selectedIndex]?.previewIndex || 0,
    logoStyle: controls["logo-style"].value,
    logoCorner: controls["logo-corner"].value,
    logoDisc: controls["logo-disc"].checked,
    logoCase: controls["logo-case"].checked,
  };
}

function createLabel(overrides = {}) {
  const previewIndex = overrides.previewIndex || 0;
  return {
    album: "Blue Hour",
    albumLine2: "",
    artist: "Mika Vale",
    year: "2026",
    font: "Inter",
    ...previewPalette(previewIndex),
    discLayout: "square",
    caseFormat: "case",
    caseLayout: "image-tracks",
    caseTitleBlock: true,
    jCardSpineInfo: true,
    tracks: ["01 Night Drive", "02 Glass Station", "03 Blue Hour", "04 Static Bloom", "05 Magnetic Sky", "06 Last Train"],
    spineAuto: true,
    spineFreeform: "BLUE HOUR : MIKA VALE",
    discImage: "",
    caseImage: "",
    previewIndex,
    ...defaultLogoSettings(),
    ...overrides,
  };
}

function previewImage(labelConfig, placement) {
  const index = labelConfig.previewIndex % previewArtwork.length;
  return previewArtwork[index][placement];
}

function previewPalette(index) {
  return previewPalettes[index % previewPalettes.length];
}

function syncLogoSettings() {
  if (controls["logo-corner"].value === "top-left") {
    controls["logo-corner"].value = "bottom-right";
  }
}

function saveSelectedLabel() {
  if (state.isSyncingControls || !state.labels.length) return;
  state.labels[state.selectedIndex] = currentLabelFromControls();
}

function labelForCopy(index) {
  saveSelectedLabel();
  if (!activeLayout().usesSheetMode || controls["sheet-mode"].value !== "multiple") return state.labels[state.selectedIndex];
  return state.labels[index % state.labels.length] || state.labels[0];
}

function syncLabelControls() {
  const labelConfig = state.labels[state.selectedIndex];
  if (!labelConfig) return;
  state.isSyncingControls = true;
  controls.album.value = labelConfig.album;
  controls["album-line2"].value = labelConfig.albumLine2 || "";
  controls.artist.value = labelConfig.artist;
  controls.year.value = labelConfig.year;
  controls.font.value = labelConfig.font;
  controls["disc-bg"].value = labelConfig.discBg;
  controls["disc-text"].value = labelConfig.discText;
  controls["case-bg"].value = labelConfig.caseBg;
  controls["case-text"].value = labelConfig.caseText;
  controls["spine-bg"].value = labelConfig.spineBg;
  controls["spine-text"].value = labelConfig.spineText;
  controls["disc-layout"].value = labelConfig.discLayout;
  controls["case-format"].value = labelConfig.caseFormat || "case";
  controls["case-layout"].value = labelConfig.caseLayout;
  controls["case-title-block"].checked = labelConfig.caseTitleBlock ?? true;
  controls["j-card-spine-info"].checked = labelConfig.jCardSpineInfo ?? true;
  controls.tracks.value = labelConfig.tracks.join("\n");
  controls["spine-auto"].checked = labelConfig.spineAuto;
  controls["spine-freeform"].value = labelConfig.spineFreeform;
  controls["logo-style"].value = labelConfig.logoStyle || "auto";
  controls["logo-corner"].value = labelConfig.logoCorner || "bottom-right";
  controls["logo-disc"].checked = labelConfig.logoDisc ?? true;
  controls["logo-case"].checked = labelConfig.logoCase ?? true;
  controls["disc-image"].value = "";
  controls["case-image"].value = "";
  state.isSyncingControls = false;
  syncSpineFreeform();
  syncTracklisting();
  syncCaseFormatHint();
  syncCaseOptions();
  syncImageClearButtons();
}

function syncLabelPicker() {
  const picker = controls["selected-label"];
  picker.innerHTML = state.labels
    .map((labelConfig, index) => {
      const name = labelConfig.album || `Label ${index + 1}`;
      return `<option value="${index}">Label ${index + 1}: ${escapeXml(name)}</option>`;
    })
    .join("");
  picker.value = String(Math.min(state.selectedIndex, state.labels.length - 1));
}

function fileToDataUrl(file) {
  return new Promise((resolve) => {
    if (!file) return resolve("");
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

function chamferPath({ x, y, width, height, chamfer }) {
  return [
    `M ${x + chamfer} ${y}`,
    `H ${x + width}`,
    `V ${y + height}`,
    `H ${x}`,
    `V ${y + chamfer}`,
    "Z",
  ].join(" ");
}

function bleedBox(label) {
  const b = bleed();
  return {
    x: label.x - b,
    y: label.y - b,
    width: label.width + b * 2,
    height: label.height + b * 2,
  };
}

function imageBleedBox(label) {
  const b = imageBleed();
  return {
    x: label.x - b,
    y: label.y - b,
    width: label.width + b * 2,
    height: label.height + b * 2,
  };
}

function labelAt(kind, x, y) {
  return { ...labelSizes[kind], x, y };
}

function caseLabelFor(label, labelConfig) {
  const size = labelConfig.caseFormat === "j-card" ? labelSizes.jCard : labelSizes.case;
  return { ...label, width: size.width, height: size.height };
}

function caseHeightFor(labelConfig) {
  return labelConfig?.caseFormat === "j-card" ? labelSizes.jCard.height : labelSizes.case.height;
}

function sheetCopies(labelConfigs = []) {
  if (SINGLE_DISC_LAYOUTS.includes(activeLayoutName())) return [{}];
  if (activeLayoutName() === "selphy-postcard-3discs") {
    // Three discs in a row with room for each one's crop marks, and the three spines stacked in a column below so
    // they can be cut out one after another.
    const discPitch = labelSizes.disc.width + 2 * (CROP_GAP + CROP_LEN);
    const left = (148 - (discPitch * 2 + labelSizes.disc.width)) / 2;
    const spinePitch = labelSizes.spine.height + 2 * (SPINE_CROP_GAP + SPINE_CROP_LEN);
    return [0, 1, 2].map((index) => ({
      disc: labelAt("disc", left + index * discPitch, 6),
      spine: { ...labelAt("spine", left, 70.5 + index * spinePitch), rotated: false },
    }));
  }
  if (activeLayoutName() === "selphy-postcard-discs") {
    const columnCentres = [POSTCARD_DISC_COLUMN_CENTRES[0], POSTCARD_DISC_COLUMN_CENTRES[1]];
    return columnCentres.map((centre) => ({
      disc: labelAt("disc", centre - labelSizes.disc.width / 2, 10),
      spine: { ...labelAt("spine", centre - labelSizes.spine.width / 2, 76), rotated: false },
    }));
  }
  if (activeLayoutName() === "selphy-postcard") {
    const spineY = POSTCARD_MARGIN + caseHeightFor(labelConfigs[0]) + POSTCARD_MARGIN;
    return [
      {
        case: labelAt("case", POSTCARD_MARGIN, POSTCARD_MARGIN),
        spine: { ...labelAt("spine", POSTCARD_MARGIN, spineY), rotated: false },
        disc: labelAt("disc", POSTCARD_DISC_X, POSTCARD_MARGIN),
      },
    ];
  }
  if (activeLayoutName() === "pixcut-sticker") {
    // One full set stacked down the middle of the printable area: case, disc, then the spine flat below.
    const { width } = activeLayout();
    const caseSize = labelConfigs[0]?.caseFormat === "j-card" ? labelSizes.jCard : labelSizes.case;
    const blockHeight = caseSize.height + PIXCUT_GAP + labelSizes.disc.height + PIXCUT_GAP + labelSizes.spine.height;
    const top = PIXCUT_PRINTABLE.y + (PIXCUT_PRINTABLE.height - blockHeight) / 2;
    const discY = top + caseSize.height + PIXCUT_GAP;
    return [
      {
        case: labelAt("case", (width - caseSize.width) / 2, top),
        disc: labelAt("disc", (width - labelSizes.disc.width) / 2, discY),
        spine: { ...labelAt("spine", (width - labelSizes.spine.width) / 2, discY + labelSizes.disc.height + PIXCUT_GAP), rotated: false },
      },
    ];
  }
  if (activeLayoutName() === "pixcut-sticker-discs") {
    // Four discs in a 2 x 2 grid with the four spines stacked in a column below, centred in the printable area.
    const { width } = activeLayout();
    const discPitchX = labelSizes.disc.width + 11;
    const discPitchY = labelSizes.disc.height + PIXCUT_GAP;
    const spinePitch = labelSizes.spine.height + 4;
    const blockHeight = discPitchY + labelSizes.disc.height + PIXCUT_GAP + spinePitch * 3 + labelSizes.spine.height;
    const top = PIXCUT_PRINTABLE.y + (PIXCUT_PRINTABLE.height - blockHeight) / 2;
    const left = (width - (discPitchX + labelSizes.disc.width)) / 2;
    const spineTop = top + discPitchY + labelSizes.disc.height + PIXCUT_GAP;
    return [0, 1, 2, 3].map((index) => ({
      disc: labelAt("disc", left + (index % 2) * discPitchX, top + Math.floor(index / 2) * discPitchY),
      spine: { ...labelAt("spine", (width - labelSizes.spine.width) / 2, spineTop + index * spinePitch), rotated: false },
    }));
  }
  const count = activeCount();
  const caseXs = [8, 86];
  const discMainYs = [8, 73, 138, 203];
  const discBottomXs = [83, 124, 165, 165];
  const usedCaseRows = Math.ceil(count / 2);
  const caseRowHeights = Array.from({ length: usedCaseRows }, (_, row) =>
    Math.max(
      caseHeightFor(labelConfigs[row * 2]),
      row * 2 + 1 < count ? caseHeightFor(labelConfigs[row * 2 + 1]) : 0,
    )
  );
  const caseYs = caseRowHeights.reduce((rows, height, index) => {
    rows.push(index === 0 ? 8 : rows[index - 1] + caseRowHeights[index - 1] + CASE_ROW_GAP);
    return rows;
  }, []);
  const spineY = count ? caseYs[usedCaseRows - 1] + caseRowHeights[usedCaseRows - 1] + CASE_ROW_GAP : 203;
  const spineBlock = { x: 8, y: spineY, gap: 5.4 };

  return Array.from({ length: count }, (_, index) => {
    const caseCol = index % 2;
    const caseRow = Math.floor(index / 2);
    const caseX = caseXs[caseCol];
    const caseY = caseYs[caseRow];
    const discX = index < 4 ? 165 : discBottomXs[index - 4];
    const discY = index < 4 ? discMainYs[index] : discMainYs[3];

    return {
      disc: labelAt("disc", discX, discY),
      case: labelAt("case", caseX, caseY),
      spine: { ...labelAt("spine", spineBlock.x, spineBlock.y + index * spineBlock.gap), rotated: false },
    };
  });
}

function cropMarks(label, includeChamfer = false, gap = layoutSetting("cropGap", CROP_GAP), length = layoutSetting("cropLen", CROP_LEN)) {
  if (!activeLayout().cropMarks) return "";
  const left = label.x;
  const right = label.x + label.width;
  const top = label.y;
  const bottom = label.y + label.height;
  const marks = [
    [left, top - gap, left, top - gap - length],
    [left, bottom + gap, left, bottom + gap + length],
    [right, top - gap, right, top - gap - length],
    [right, bottom + gap, right, bottom + gap + length],
    [left - gap, top, left - gap - length, top],
    [right + gap, top, right + gap + length, top],
    [left - gap, bottom, left - gap - length, bottom],
    [right + gap, bottom, right + gap + length, bottom],
  ];
  const lines = marks
    .map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`)
    .join("");

  // The 45 degree corner cut is marked by two ticks lying on the cut line itself, extended out past the left and
  // top edges, so a ruler laid through both ticks shows exactly where to trim.
  const diagonalGap = gap / Math.SQRT2;
  const diagonalLength = length / Math.SQRT2;
  const chamferMarks = includeChamfer
    ? [
        [label.x - diagonalGap, label.y + label.chamfer + diagonalGap, label.x - diagonalGap - diagonalLength, label.y + label.chamfer + diagonalGap + diagonalLength],
        [label.x + label.chamfer + diagonalGap, label.y - diagonalGap, label.x + label.chamfer + diagonalGap + diagonalLength, label.y - diagonalGap - diagonalLength],
      ]
        .map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`)
        .join("")
    : "";

  return `<g class="crop-marks">${lines}${chamferMarks}</g>`;
}

function jCardFoldMarks(label) {
  const y = label.y + J_CARD_SCORE_Y;
  // The ticks outside the label are cutting guides; layouts without crop marks keep only the fold line itself.
  const ticks = activeLayout().cropMarks
    ? `<line x1="${label.x - layoutSetting("cropGap", CROP_GAP) - layoutSetting("cropLen", CROP_LEN)}" y1="${y}" x2="${label.x - layoutSetting("cropGap", CROP_GAP)}" y2="${y}" />
    <line x1="${label.x + label.width + layoutSetting("cropGap", CROP_GAP)}" y1="${y}" x2="${label.x + label.width + layoutSetting("cropGap", CROP_GAP) + layoutSetting("cropLen", CROP_LEN)}" y2="${y}" />`
    : "";
  return `<g class="fold-marks">
    <line x1="${label.x}" y1="${y}" x2="${label.x + label.width}" y2="${y}" />
    ${ticks}
  </g>`;
}

function imageFill(href, box, mode = "cover") {
  if (!href) return "";
  const preserve = mode === "contain" ? "xMidYMid meet" : "xMidYMid slice";
  return `<image href="${href}" x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" preserveAspectRatio="${preserve}" />`;
}

function placeholderArt(box, variant = "disc") {
  const dark = variant === "case";
  const base = dark ? "#18212b" : "#dfe6e1";
  const mid = dark ? "#2a3945" : "#aeb9b2";
  const accent = dark ? "#d9b36c" : "#0f6f77";
  const soft = dark ? "#334553" : "#f5efe2";
  const cx = box.x + box.width * 0.5;
  const cy = box.y + box.height * 0.5;

  return `<g>
    <rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" fill="${base}" />
    <rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height * 0.34}" fill="${soft}" opacity="0.82" />
    <circle cx="${cx}" cy="${cy}" r="${Math.min(box.width, box.height) * 0.31}" fill="none" stroke="${accent}" stroke-width="1.1" opacity="0.78" />
    <circle cx="${cx}" cy="${cy}" r="${Math.min(box.width, box.height) * 0.13}" fill="${accent}" opacity="0.75" />
    <path d="M ${box.x - 2} ${box.y + box.height * 0.72} L ${box.x + box.width * 0.35} ${box.y + box.height * 0.45} L ${box.x + box.width + 2} ${box.y + box.height * 0.82}" fill="none" stroke="${mid}" stroke-width="1.3" opacity="0.9" />
    <path d="M ${box.x + box.width * 0.12} ${box.y + box.height + 2} L ${box.x + box.width * 0.82} ${box.y - 2}" fill="none" stroke="#ffffff" stroke-width="0.65" opacity="${dark ? "0.18" : "0.55"}" />
    <path d="M ${box.x + box.width * 0.72} ${box.y + box.height + 2} L ${box.x + box.width + 2} ${box.y + box.height * 0.55}" fill="none" stroke="#ffffff" stroke-width="0.65" opacity="${dark ? "0.14" : "0.48"}" />
  </g>`;
}

function colorLuminance(hex) {
  const clean = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((index) => parseInt(clean.slice(index, index + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function logoEnabled(placement) {
  return placement !== "spine";
}

function logoHref(placement, labelConfig) {
  const style = labelConfig.logoStyle || "auto";
  if (style === "none" || style === "emoji") return "";
  if (style === "black" || style === "white") return builtInLogos[style];

  const bg = labelConfig[`${placement}Bg`] || labelConfig.caseBg;
  return colorLuminance(bg) < 0.45 ? builtInLogos.white : builtInLogos.black;
}

function logoUse(label, placement, labelConfig) {
  const href = logoHref(placement, labelConfig);
  const logoStyle = labelConfig.logoStyle || "auto";
  if (!logoEnabled(placement) || !labelConfig[`logo${placement[0].toUpperCase()}${placement.slice(1)}`]) return "";
  if (!href && logoStyle !== "emoji") return "";
  const width = 12;
  const height = 5;
  const corner = placement === "disc" && labelConfig.logoCorner === "bottom-left" ? "bottom-right" : labelConfig.logoCorner || "bottom-right";
  const marginX = corner.endsWith("right") ? -1.6 : 1.2;
  const marginY = 1.2;
  const x = corner.endsWith("left") ? label.x + marginX : label.x + label.width - width - marginX;
  const y = corner.startsWith("top") ? label.y + marginY : label.y + label.height - height - marginY;
  if (logoStyle === "emoji") {
    const fontSize = 4.6;
    return `<text x="${x + width / 2}" y="${y + height * 0.8}" text-anchor="middle" fill="${labelConfig[`${placement}Text`] || labelConfig.caseText}" font-size="${fontSize}">💽</text>`;
  }
  return `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid meet" />`;
}

const measureContext = document.createElement("canvas").getContext("2d");
const requestedFonts = new Set();

function textWidth(text, size, weight, font) {
  const spec = `${weight} 100px "${font}"`;
  if (!requestedFonts.has(spec) && !document.fonts.check(spec)) {
    // The web font isn't loaded yet, so measurements would use a fallback face. Load it, then re-render once.
    requestedFonts.add(spec);
    document.fonts.load(spec, text).then(() => renderSheet());
  }
  measureContext.font = `${spec}, sans-serif`;
  return (measureContext.measureText(text).width / 100) * size;
}

// Draws one line of text that must stay between minX and right. If it's too long it first slides left towards
// minX, then shrinks (down to minScale of the nominal size), and finally truncates with an ellipsis.
function fitText(text, labelConfig, options) {
  const { left, fontSize, line } = measureFit(text, labelConfig, options);
  const { y, weight = "normal", fill, attrs = "" } = options;
  const weightAttr = weight === "bold" ? ' font-weight="bold"' : "";
  return `<text x="${left}" y="${y}" fill="${fill}" font-family=${fontStack(labelConfig)} font-size="${fontSize}"${weightAttr}${attrs}>${escapeXml(line)}</text>`;
}

function measureFit(text, labelConfig, { x, minX = x, right, size, weight = "normal", minScale = 0.6 }) {
  const font = labelConfig.font;
  let left = x;
  let fontSize = size;
  let line = text;
  let width = textWidth(line, fontSize, weight, font);

  if (left + width > right) left = minX;
  if (left + width > right) {
    fontSize = Math.max(size * minScale, size * Math.min(1, (right - left) / width));
    width = textWidth(line, fontSize, weight, font);
    while (line.length > 1 && left + width > right) {
      line = line.slice(0, -1).trimEnd();
      width = textWidth(`${line}\u2026`, fontSize, weight, font);
    }
    if (line !== text) line += "\u2026";
  }

  return { left, fontSize, line };
}

function renderDisc(label, copyIndex, labelConfig) {
  const clipId = `disc-clip-${copyIndex}`;
  const path = chamferPath(label);
  const bg = labelConfig.discBg;
  const text = labelConfig.discText;
  const layout = labelConfig.discLayout;
  const bleedRect = bleedBox(label);
  let body = `<rect x="${bleedRect.x}" y="${bleedRect.y}" width="${bleedRect.width}" height="${bleedRect.height}" fill="${bg}" />
    <path d="${path}" fill="${bg}" />`;

  if (layout === "full") {
    body += imageFill(labelConfig.discImage || previewImage(labelConfig, "disc"), imageBleedBox(label));
  } else if (layout === "square") {
    const size = 31.5;
    const img = { x: label.x + 2.1, y: label.y + 10.6, width: size, height: size };
    body += `<g clip-path="url(#${clipId})">${imageFill(labelConfig.discImage || previewImage(labelConfig, "disc"), img)}</g>`;
  }

  if (layout !== "full") {
    const fit = { minX: label.x + 1, right: label.x + label.width - 1.2, fill: text };
    const title = { ...fit, x: label.x + 2.2, size: 3.4, weight: "bold" };
    // Both title lines share a left edge: if either has to slide left to fit, the other follows it.
    const titleLeft = Math.min(
      measureFit(labelConfig.album, labelConfig, title).left,
      labelConfig.albumLine2 ? measureFit(labelConfig.albumLine2, labelConfig, title).left : title.x,
    );
    const alignedTitle = { ...title, x: titleLeft, minX: titleLeft };
    body += fitText(labelConfig.album, labelConfig, { ...alignedTitle, y: label.y + 5.7 });
    if (labelConfig.albumLine2) {
      body += fitText(labelConfig.albumLine2, labelConfig, { ...alignedTitle, y: label.y + 9.2 });
    }
    body += fitText(labelConfig.artist, labelConfig, { ...fit, x: label.x + 2.2, y: label.y + label.height - 6.2, size: 2.6, weight: "bold" });
    body += fitText(labelConfig.year, labelConfig, { ...fit, x: label.x + 2.2, y: label.y + label.height - 2.6, size: 2.2 });
  }

  body += logoUse(label, "disc", labelConfig);

  return `<clipPath id="${clipId}"><path d="${path}" /></clipPath><g${exactCutClip(clipId)}>${body}</g>${cropMarks(label, true)}`;
}

function renderCase(label, copyIndex, labelConfig) {
  label = caseLabelFor(label, labelConfig);
  const clipId = `case-clip-${copyIndex}`;
  const bg = labelConfig.caseBg;
  const text = labelConfig.caseText;
  const layout = labelConfig.caseLayout;
  const album = labelConfig.album;
  const artistYear = `${labelConfig.artist} - ${labelConfig.year}`;
  const tracks = labelConfig.tracks || [];
  const isJCard = labelConfig.caseFormat === "j-card";
  const contentY = isJCard ? 1 : 0;
  const showTitleBlock = labelConfig.caseTitleBlock ?? true;
  const showJCardSpineInfo = labelConfig.jCardSpineInfo ?? true;
  const spineCopy = labelConfig.spineAuto ? `${labelConfig.album} : ${labelConfig.artist}` : labelConfig.spineFreeform;
  const textAt = (value, options) => fitText(value, labelConfig, { fill: text, ...options });
  const bleedRect = bleedBox(label);
  let body = `<rect x="${bleedRect.x}" y="${bleedRect.y}" width="${bleedRect.width}" height="${bleedRect.height}" fill="${bg}" />
    <rect x="${label.x}" y="${label.y}" width="${label.width}" height="${label.height}" fill="${bg}" />`;
  const titleBlock = () => `<rect x="${label.x + 4}" y="${label.y + 4 + contentY}" width="${label.width - 8}" height="13" fill="${bg}" opacity="0.88" />
    ${textAt(album, { x: label.x + 6, minX: label.x + 4.8, right: label.x + label.width - 5, y: label.y + 9.5 + contentY, size: 4.2, weight: "bold" })}
    ${textAt(artistYear, { x: label.x + 6, minX: label.x + 4.8, right: label.x + label.width - 5, y: label.y + 14 + contentY, size: 2.5 })}`;
  const textPanel = (x, y, width, height) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" opacity="0.88" fill="${bg}" />`;

  if (layout === "image") {
    body += imageFill(labelConfig.caseImage || previewImage(labelConfig, "case"), imageBleedBox(label));
  } else if (layout === "background-tracks") {
    body += imageFill(labelConfig.caseImage || previewImage(labelConfig, "case"), imageBleedBox(label));
    body += titleBlock();
    const panel = { x: label.x + 4, y: label.y + 20 + contentY, width: label.width - 8, height: 36 };
    body += textPanel(panel.x, panel.y, panel.width, panel.height);
    tracks.slice(0, 13).forEach((line, index) => {
      body += textAt(line, { x: panel.x + 2, minX: panel.x + 1, right: panel.x + panel.width - 1.5, y: panel.y + 5 + index * 2.35, size: 2.1, minScale: 0.7 });
    });
  } else if (layout === "image-tracks") {
    const img = { x: label.x + 5, y: label.y + 16 + contentY, width: 27, height: 27 };
    const heading = { x: label.x + 5, minX: label.x + 3, right: label.x + label.width - 3 };
    body += textAt(album, { ...heading, y: label.y + 8 + contentY, size: 4.6, weight: "bold" });
    body += textAt(artistYear, { ...heading, y: label.y + 12.5 + contentY, size: 2.7, weight: "bold" });
    body += imageFill(labelConfig.caseImage || previewImage(labelConfig, "case"), img);
    tracks.slice(0, 13).forEach((line, index) => {
      body += textAt(line, { x: label.x + 36, minX: label.x + 34.5, right: label.x + label.width - 2.5, y: label.y + 18 + contentY + index * 3, size: 2.25, minScale: 0.7 });
    });
  } else {
    const heading = { x: label.x + 5, minX: label.x + 3, right: label.x + label.width - 3 };
    body += textAt(album, { ...heading, y: label.y + 8 + contentY, size: 5.2, weight: "bold" });
    body += textAt(artistYear, { ...heading, y: label.y + 13 + contentY, size: 3, weight: "bold" });
    tracks.slice(0, 13).forEach((line, index) => {
      body += textAt(line, { ...heading, y: label.y + 20 + contentY + index * 3.2, size: 2.35, minScale: 0.7 });
    });
  }

  if (layout === "image" && showTitleBlock) {
    body += titleBlock();
  }

  if (isJCard) {
    body += `<rect x="${label.x}" y="${label.y}" width="${label.width}" height="${J_CARD_SCORE_Y}" fill="${bg}" />`;
    if (layout !== "image" || showJCardSpineInfo) {
      body += textAt(spineCopy, { x: label.x + 3, minX: label.x + 2, right: label.x + label.width - 2, y: label.y + J_CARD_SCORE_Y / 2, size: 2.75, weight: "bold", attrs: ' dominant-baseline="middle"' });
    }
  }

  body += logoUse(label, "case", labelConfig);
  const foldMarks = isJCard ? jCardFoldMarks(label) : "";
  return `<clipPath id="${clipId}"><rect x="${label.x}" y="${label.y}" width="${label.width}" height="${label.height}" /></clipPath><g${exactCutClip(clipId)}>${body}</g>${cropMarks(label)}${foldMarks}`;
}

function renderSpine(label, labelConfig) {
  const bg = labelConfig.spineBg;
  const spineText = labelConfig.spineAuto
    ? `${labelConfig.album} : ${labelConfig.artist}`
    : labelConfig.spineFreeform;
  const usable = label.width - 1.5;
  const textOptions = { fill: labelConfig.spineText, y: 2.5, size: 2.75, weight: "bold", attrs: ' dominant-baseline="middle"' };
  const sb = spineBleed();
  const spineBleed = layoutSetting("spineBleed", SPINE_BLEED);
  const spineGap = layoutSetting("spineCropGap", SPINE_CROP_GAP);
  const spineLen = layoutSetting("spineCropLen", SPINE_CROP_LEN);

  if (label.rotated) {
    const local = { x: 0, y: 0, width: labelSizes.spine.width, height: labelSizes.spine.height };
    const rotatedBox = { x: label.x + label.width - label.height, y: label.y, width: label.height, height: label.width };
    return `${cropMarks(rotatedBox, false, spineGap, spineLen)}
    <g transform="translate(${label.x + label.width} ${label.y}) rotate(90)">
      <rect x="${-sb}" y="${-sb}" width="${local.width + sb * 2}" height="${local.height + sb * 2}" fill="${bg}" />
      ${fitText(spineText, labelConfig, { ...textOptions, x: 2, minX: 1.2, right: usable })}
    </g>`;
  }

  return `<g>
    <rect x="${label.x - sb}" y="${label.y - sb}" width="${label.width + sb * 2}" height="${label.height + sb * 2}" fill="${bg}" />
    ${fitText(spineText, labelConfig, { ...textOptions, x: label.x + 2, minX: label.x + 1.2, right: label.x + usable, y: label.y + 2.5 })}
  </g>${cropMarks(label, false, spineGap, spineLen)}`;
}

function renderScaleCheck() {
  const check = activeLayout().scaleCheck;
  if (!check) return "";
  const { x, y, width } = check;
  const ticks = Array.from({ length: 6 }, (_, index) => {
    const tickX = x + index * 10;
    const tickHeight = index === 0 || index === 5 ? 4 : 2.5;
    return `<line x1="${tickX}" y1="${y}" x2="${tickX}" y2="${y - tickHeight}" />`;
  }).join("");

  return `<g class="scale-check">
    <line x1="${x}" y1="${y}" x2="${x + width}" y2="${y}" />
    ${ticks}
    <text x="${x + width / 2}" y="${y - 5.2}" text-anchor="middle">5 cm</text>
  </g>`;
}

// Everything prints at 100% with nothing cropped. The 59 mm spine strip is too long to lie flat under the 36.7 mm
// disc label on a 54 mm wide sticker, so it runs vertically beside it. Horizontally the disc label's crop marks,
// the spine's crop marks and the gap between the two parts are packed side by side, with any spare width split
// evenly between the page edges. The pair is centred vertically.
function renderCardContents(labelConfig) {
  const { disc, spine } = labelSizes;
  const { width, height } = activeLayout();
  const discMarks = layoutSetting("cropGap", CROP_GAP) + layoutSetting("cropLen", CROP_LEN);
  const spineMarks = layoutSetting("spineCropGap", SPINE_CROP_GAP) + layoutSetting("spineCropLen", SPINE_CROP_LEN);
  const gap = discMarks + spineMarks;
  const spare = width - (discMarks + disc.width + gap + spine.height + spineMarks);
  const left = discMarks + spare / 2;
  const blockHeight = Math.max(disc.height, spine.width);
  const top = layoutSetting("top", (height - blockHeight) / 2);
  // Both parts share the same top edge so their top crop marks line up.
  const discLabel = labelAt("disc", left, top);
  const spineRight = left + disc.width + gap + spine.height;
  const spineLabel = { ...labelAt("spine", spineRight - spine.width, top), rotated: true };
  return `${renderDisc(discLabel, 0, labelConfig)}${renderSpine(spineLabel, labelConfig)}`;
}

function syncPrintPage() {
  const { width, height } = activeLayout();
  let style = document.getElementById("print-page-style");
  if (!style) {
    style = document.createElement("style");
    style.id = "print-page-style";
    document.head.appendChild(style);
  }
  style.textContent = `@media print { @page { size: ${width}mm ${height}mm; margin: 0; } .sheet-host, .sheet-host svg { width: ${width}mm; height: ${height}mm; } }`;
}

function renderSheet() {
  const PAGE = activeLayout();
  const count = activeCount();
  const labelConfigs = Array.from({ length: count }, (_, index) => labelForCopy(index));
  const copies = sheetCopies(labelConfigs);
  let artwork;
  if (SINGLE_DISC_LAYOUTS.includes(activeLayoutName())) {
    artwork = renderCardContents(labelConfigs[0]);
  } else {
    const cases = copies.map((copy, index) => (copy.case ? renderCase(copy.case, index, labelConfigs[index]) : "")).join("");
    const spines = copies.map((copy, index) => renderSpine(copy.spine, labelConfigs[index])).join("");
    const discs = copies.map((copy, index) => renderDisc(copy.disc, index, labelConfigs[index])).join("");
    artwork = cases + spines + discs;
  }
  syncPrintPage();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PAGE.width}mm" height="${PAGE.height}mm" viewBox="0 0 ${PAGE.width} ${PAGE.height}">
    <style>
      .crop-marks line { ${PAGE.markStroke} }
      .fold-marks line { ${PAGE.markStroke} stroke-dasharray: 1.2 0.8; }
      .scale-check line { ${PAGE.markStroke} }
      .scale-check text { fill: #68707a; font-family: Inter, sans-serif; font-size: 2.5px; font-weight: 700; }
      text { dominant-baseline: alphabetic; }
    </style>
    ${PAGE.transparentPng ? "" : `<rect width="${PAGE.width}" height="${PAGE.height}" fill="#fff" />`}
    ${artwork}
    ${renderScaleCheck()}
  </svg>`;
  sheetHost.innerHTML = svg;
  return svg;
}

function syncSheetMode() {
  const labelSetField = document.getElementById("label-set-field");
  const layout = activeLayout();
  const selphy = isSelphy();
  labelSetField.classList.toggle("hidden", layout.usesSheetMode && controls["sheet-mode"].value !== "multiple");
  document.getElementById("sheet-mode-field").classList.toggle("hidden", !layout.usesSheetMode);
  document.getElementById("copies-field").classList.toggle("hidden", layout.copies !== null);
  document.getElementById("download-png").classList.toggle("hidden", !selphy);
  const { width, height } = layout;
  document.getElementById("preview-scale").textContent = selphy
    ? `100% print scale, ${width} x ${height} mm`
    : "100% print scale on A4";
  const dpi = layoutDpi();
  document.getElementById("download-png").textContent = `Export PNG (${dpi} dpi)`;
  const pxSize = `${mmToPx(width, dpi)} x ${mmToPx(height, dpi)} px`;
  const hint = document.getElementById("layout-hint");
  hint.classList.toggle("hidden", !selphy);
  hint.textContent = {
    "selphy-postcard": `Prints the case label, disc label and spine for the label selected under Editing label. 300 dpi: ${pxSize}.`,
    "selphy-postcard-discs": `Prints two disc labels, each with its own spine, and no case label. Use "Multiple labels from list" to print Label 1 and Label 2, or "Full sheet of this label" for two copies of the same label. 300 dpi: ${pxSize}.`,
    "selphy-postcard-3discs": `Prints three disc labels in a row with their three spines stacked below, and no case label. Use "Multiple labels from list" for Labels 1 to 3, or "Full sheet of this label" for three copies. 300 dpi: ${pxSize}.`,
    "selphy-card": `Prints the disc label and a vertical spine strip for the label selected under Editing label, both at 100% scale with crop marks and nothing cropped. 300 dpi: ${pxSize}.`,
    "pixcut-sticker": `Prints the case label, disc label and spine for the label selected under Editing label on a Liene PixCut S1 4 x 7 in sticker sheet. Export the PNG, open it in the Liene app and use Separate Cutting: labels print at exact size with no crop marks so the PixCut can kiss-cut each one. 300 dpi: ${pxSize}.`,
    "pixcut-sticker-discs": `Prints four disc labels with their spines, and no case label, on a Liene PixCut S1 4 x 7 in sticker sheet. Use "Multiple labels from list" for Labels 1 to 4, or "Full sheet of this label" for four copies. Export the PNG, open it in the Liene app and use Separate Cutting: labels print at exact size with no crop marks so the PixCut can kiss-cut each one. 300 dpi: ${pxSize}.`,
    "brother-vc500w": `Prints the disc label with a vertical spine strip beside it for the label selected under Editing label, on a 50 mm wide roll with shortened bleed and crop marks to save media. The page is only as long as the artwork. ${dpi} dpi: ${pxSize}.`,
  }[activeLayoutName()] || "";
  syncLabelPicker();
}

function syncSpineFreeform() {
  document.getElementById("spine-freeform-field").classList.toggle("hidden", controls["spine-auto"].checked);
}

function syncTracklisting() {
  document.getElementById("tracklisting-field").classList.toggle("hidden", controls["case-layout"].value === "image");
}

function syncCaseOptions() {
  const isFullImage = controls["case-layout"].value === "image";
  const isJCard = controls["case-format"].value === "j-card";
  document.getElementById("case-image-options").classList.toggle("hidden", !isFullImage);
  document.getElementById("j-card-spine-info-option").classList.toggle("hidden", !isFullImage || !isJCard);
}

function syncCaseFormatHint() {
  const isJCard = controls["case-format"].value === "j-card";
  document.getElementById("case-image-size-title").textContent = isJCard ? "Full J card image:" : "Full case image:";
  document.getElementById("case-image-trim-size").textContent = isJCard
    ? "640 x 602 px to 700 x 659 px at trim size, or"
    : "640 x 541 px to 700 x 592 px at trim size, or";
  document.getElementById("case-image-bleed-size").textContent = isJCard
    ? "680 x 642 px to 740 x 699 px with 2 mm bleed."
    : "680 x 580 px to 740 x 632 px with 2 mm bleed.";
}

function syncImageClearButtons() {
  const labelConfig = state.labels[state.selectedIndex];
  document.getElementById("clear-disc-image").classList.toggle("hidden", !labelConfig?.discImage);
  document.getElementById("clear-case-image").classList.toggle("hidden", !labelConfig?.caseImage);
}

function download(name, contents, type) {
  const blob = new Blob([contents], { type });
  downloadBlob(name, blob);
}

function downloadBlob(name, blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function blobToDataUrl(blob) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";

  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }

  return btoa(binary);
}

function pdfFontFileName(fontFamily) {
  return `${fontFamily.replace(/[^a-z0-9]/gi, "")}.ttf`;
}

function usedFontFamilies(labelConfigs) {
  return [...new Set(labelConfigs.map((labelConfig) => labelConfig.font))];
}

async function registerPdfFonts(pdf, labelConfigs) {
  const fontFamilies = usedFontFamilies(labelConfigs);

  await Promise.all(
    fontFamilies.map(async (fontFamily) => {
      const path = pdfFonts[fontFamily];
      if (!path) return;

      const response = await fetch(path);
      if (!response.ok) throw new Error(`Unable to load PDF font: ${fontFamily}`);

      const fileName = pdfFontFileName(fontFamily);
      const base64 = arrayBufferToBase64(await response.arrayBuffer());
      pdf.addFileToVFS(fileName, base64);
      pdf.addFont(fileName, fontFamily, "normal");
      pdf.addFont(fileName, fontFamily, "bold");
    }),
  );
}

async function embedSvgFonts(svg, labelConfigs) {
  const rules = await Promise.all(
    usedFontFamilies(labelConfigs).map(async (fontFamily) => {
      const path = pdfFonts[fontFamily];
      if (!path) return "";

      const response = await fetch(path);
      if (!response.ok) throw new Error(`Unable to load SVG font: ${fontFamily}`);

      const base64 = arrayBufferToBase64(await response.arrayBuffer());
      return `@font-face { font-family: "${fontFamily}"; src: url("data:font/truetype;base64,${base64}") format("truetype"); font-weight: 400 900; font-style: normal; }`;
    }),
  );

  const style = svg.querySelector("style") || document.createElementNS("http://www.w3.org/2000/svg", "style");
  style.textContent = `${rules.filter(Boolean).join("\n")}\n${style.textContent}`;
  if (!style.parentNode) svg.insertBefore(style, svg.firstChild);
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = dataUrl;
  });
}

async function imageHrefToDataUrl(href) {
  if (href.startsWith("data:")) return href;

  const response = await fetch(href);
  if (!response.ok) throw new Error(`Unable to load image: ${href}`);
  return blobToDataUrl(await response.blob());
}

async function rasterizeImageForPdf(dataUrl, imageNode) {
  if (dataUrl.startsWith("data:image/svg")) return dataUrl;

  const image = await loadImage(dataUrl);
  const boxWidth = Number(imageNode.getAttribute("width"));
  const boxHeight = Number(imageNode.getAttribute("height"));
  const scale = 12;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(boxWidth * scale));
  canvas.height = Math.max(1, Math.round(boxHeight * scale));

  const context = canvas.getContext("2d");
  const boxRatio = canvas.width / canvas.height;
  const imageRatio = image.naturalWidth / image.naturalHeight;
  const preserve = imageNode.getAttribute("preserveAspectRatio") || "xMidYMid meet";
  const shouldCover = preserve.includes("slice");
  let sourceX = 0;
  let sourceY = 0;
  let sourceWidth = image.naturalWidth;
  let sourceHeight = image.naturalHeight;
  let targetX = 0;
  let targetY = 0;
  let targetWidth = canvas.width;
  let targetHeight = canvas.height;

  if (shouldCover && imageRatio > boxRatio) {
    sourceWidth = image.naturalHeight * boxRatio;
    sourceX = (image.naturalWidth - sourceWidth) / 2;
  } else if (shouldCover && imageRatio < boxRatio) {
    sourceHeight = image.naturalWidth / boxRatio;
    sourceY = (image.naturalHeight - sourceHeight) / 2;
  } else if (!shouldCover && imageRatio > boxRatio) {
    targetHeight = canvas.width / imageRatio;
    targetY = (canvas.height - targetHeight) / 2;
  } else if (!shouldCover && imageRatio < boxRatio) {
    targetWidth = canvas.height * imageRatio;
    targetX = (canvas.width - targetWidth) / 2;
  }

  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, targetX, targetY, targetWidth, targetHeight);
  return canvas.toDataURL("image/jpeg", 0.92);
}

async function prepareSvgForExport(svg, options = {}) {
  const clone = svg.cloneNode(true);
  const { embedFonts = false, labelConfigs = [], rasterizeImages = false } = options;
  const images = Array.from(clone.querySelectorAll("image"));

  if (embedFonts) await embedSvgFonts(clone, labelConfigs);

  await Promise.all(
    images.map(async (image) => {
      const href = image.getAttribute("href");
      if (!href) return;

      const dataUrl = await imageHrefToDataUrl(href);
      const exportUrl = rasterizeImages ? await rasterizeImageForPdf(dataUrl, image) : dataUrl;
      image.setAttribute("href", exportUrl);
      image.setAttributeNS("http://www.w3.org/1999/xlink", "href", exportUrl);
    }),
  );

  return clone;
}

async function downloadSvg() {
  renderSheet();
  const svg = sheetHost.querySelector("svg");
  if (!svg) return;
  const labelConfigs = sheetCopies().map((_, index) => labelForCopy(index));
  const preparedSvg = await prepareSvgForExport(svg, { embedFonts: true, labelConfigs });
  const contents = new XMLSerializer().serializeToString(preparedSvg);
  download(`minidisc-labels${activeLayout().suffix}.svg`, contents, "image/svg+xml");
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

// Inserts a pHYs chunk (pixels per metre) straight after IHDR so the PNG reports its print resolution.
async function setPngDpi(blob, dpi) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const pixelsPerMetre = Math.round(dpi / 0.0254);
  const chunk = new Uint8Array(21);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, 9);
  chunk.set([0x70, 0x48, 0x59, 0x73], 4);
  view.setUint32(8, pixelsPerMetre);
  view.setUint32(12, pixelsPerMetre);
  chunk[16] = 1;
  view.setUint32(17, crc32(chunk.subarray(4, 17)));
  const ihdrEnd = 8 + 25;
  const withoutPhys = [];
  // Drop any existing pHYs chunk first.
  let offset = ihdrEnd;
  const parts = [bytes.subarray(0, ihdrEnd), chunk];
  while (offset < bytes.length) {
    const length = new DataView(bytes.buffer, bytes.byteOffset + offset).getUint32(0);
    const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
    const end = offset + 12 + length;
    if (type !== "pHYs") withoutPhys.push(bytes.subarray(offset, end));
    offset = end;
  }
  return new Blob([...parts, ...withoutPhys], { type: "image/png" });
}

async function downloadPng() {
  renderSheet();
  const svg = sheetHost.querySelector("svg");
  if (!svg) return;
  const { width, height, suffix, transparentPng } = activeLayout();
  const labelConfigs = sheetCopies().map((_, index) => labelForCopy(index));
  const button = document.getElementById("download-png");
  const previousText = button.textContent;
  button.textContent = "...";
  button.disabled = true;

  try {
    const preparedSvg = await prepareSvgForExport(svg, { embedFonts: true, labelConfigs });
    const svgUrl = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(preparedSvg)], { type: "image/svg+xml" }),
    );
    const image = await loadImage(svgUrl);
    URL.revokeObjectURL(svgUrl);
    const canvas = document.createElement("canvas");
    const dpi = layoutDpi();
    canvas.width = mmToPx(width, dpi);
    canvas.height = mmToPx(height, dpi);
    const context = canvas.getContext("2d");
    if (!transparentPng) {
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    const blob = await setPngDpi(pngBlob, dpi);
    downloadBlob(`minidisc-labels${suffix}.png`, blob);
  } catch (error) {
    console.error(error);
    window.alert("PNG export failed.");
  } finally {
    button.textContent = previousText;
    button.disabled = false;
  }
}

async function downloadPdf() {
  renderSheet();
  const svg = sheetHost.querySelector("svg");
  const labelConfigs = sheetCopies().map((_, index) => labelForCopy(index));
  const jsPDF = window.jspdf?.jsPDF;
  const svg2pdf = window.svg2pdf?.svg2pdf || window.svg2pdf;

  if (!svg || !jsPDF || typeof svg2pdf !== "function") {
    window.print();
    return;
  }

  const button = document.getElementById("print-pdf");
  const previousText = button.textContent;
  button.textContent = "...";
  button.disabled = true;

  try {
    const page = activeLayout();
    const pdf = new jsPDF({
      orientation: page.width > page.height ? "landscape" : "portrait",
      unit: "mm",
      format: [page.width, page.height],
      compress: true,
      hotfixes: ["px_scaling"],
    });
    await registerPdfFonts(pdf, labelConfigs);
    const pdfSvg = await prepareSvgForExport(svg, { rasterizeImages: true });
    await svg2pdf(pdfSvg, pdf, { x: 0, y: 0, width: page.width, height: page.height });
    downloadBlob(`minidisc-labels${page.suffix}.pdf`, pdf.output("blob"));
  } catch (error) {
    console.error(error);
    window.print();
  } finally {
    button.textContent = previousText;
    button.disabled = false;
  }
}

async function handleImageUpload(event, key) {
  saveSelectedLabel();
  state.labels[state.selectedIndex][key] = await fileToDataUrl(event.target.files[0]);
  syncImageClearButtons();
  renderSheet();
}

function clearImage(key, inputId) {
  saveSelectedLabel();
  state.labels[state.selectedIndex][key] = "";
  controls[inputId].value = "";
  syncImageClearButtons();
  renderSheet();
}

function projectData() {
  saveSelectedLabel();
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    sheet: {
      layout: controls["sheet-layout"].value,
      mode: controls["sheet-mode"].value,
      copies: controls.copies.value,
      selectedIndex: state.selectedIndex,
    },
    labels: state.labels.map((labelConfig) => ({
      ...labelConfig,
      tracks: [...labelConfig.tracks],
    })),
  };
}

function normalizeProjectLabel(labelConfig, index, legacyLogo = {}) {
  const logoDefaults = {
    logoStyle: legacyLogo.style || "auto",
    logoCorner: legacyLogo.corner || "bottom-right",
    logoDisc: legacyLogo.disc ?? true,
    logoCase: legacyLogo.case ?? true,
  };
  return createLabel({
    ...logoDefaults,
    ...labelConfig,
    caseTitleBlock: labelConfig.caseTitleBlock ?? true,
    jCardSpineInfo: labelConfig.jCardSpineInfo ?? true,
    tracks: Array.isArray(labelConfig.tracks) ? labelConfig.tracks : textLines(labelConfig.tracks || ""),
    previewIndex: Number.isFinite(Number(labelConfig.previewIndex)) ? Number(labelConfig.previewIndex) : index % previewArtwork.length,
  });
}

function saveProject() {
  const contents = JSON.stringify(projectData(), null, 2);
  download("minidisc-labels-project.json", contents, "application/json");
}

async function loadProjectFile(event) {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;

  try {
    const project = JSON.parse(await file.text());
    if (!Array.isArray(project.labels) || !project.labels.length) throw new Error("Project has no labels");

    state.labels = project.labels.map((labelConfig, index) => normalizeProjectLabel(labelConfig, index, project.logo));
    state.selectedIndex = Math.min(Math.max(Number(project.sheet?.selectedIndex) || 0, 0), state.labels.length - 1);

    const savedLayout = project.sheet?.layout === "selphy-square" ? "selphy-card" : project.sheet?.layout;
    controls["sheet-layout"].value = LAYOUTS[savedLayout] ? savedLayout : "a4";
    controls["sheet-mode"].value = project.sheet?.mode || "multiple";
    controls.copies.value = project.sheet?.copies || "6";

    syncLabelPicker();
    syncLabelControls();
    syncSheetMode();
    renderSheet();
  } catch (error) {
    console.error(error);
    window.alert("That project file could not be loaded.");
  }
}

controls["disc-image"].addEventListener("change", (event) => handleImageUpload(event, "discImage"));
controls["case-image"].addEventListener("change", (event) => handleImageUpload(event, "caseImage"));

controls["selected-label"].addEventListener("change", () => {
  if (state.isSyncingControls) return;
  saveSelectedLabel();
  state.selectedIndex = Number(controls["selected-label"].value);
  syncLabelControls();
  renderSheet();
});

document.getElementById("add-label").addEventListener("click", () => {
  saveSelectedLabel();
  state.labels.push(createLabel({
    album: `Label ${state.labels.length + 1}`,
    artist: "",
    year: "",
    previewIndex: state.labels.length % previewArtwork.length,
  }));
  state.selectedIndex = state.labels.length - 1;
  syncLabelPicker();
  syncLabelControls();
  renderSheet();
});

document.getElementById("duplicate-label").addEventListener("click", () => {
  saveSelectedLabel();
  const source = state.labels[state.selectedIndex];
  state.labels.splice(state.selectedIndex + 1, 0, {
    ...source,
    tracks: [...source.tracks],
  });
  state.selectedIndex += 1;
  syncLabelPicker();
  syncLabelControls();
  renderSheet();
});

document.getElementById("delete-label").addEventListener("click", () => {
  if (state.labels.length === 1) return;
  state.labels.splice(state.selectedIndex, 1);
  state.selectedIndex = Math.max(0, state.selectedIndex - 1);
  syncLabelPicker();
  syncLabelControls();
  renderSheet();
});

document.querySelectorAll("input, select, textarea").forEach((el) => {
  if (el.type === "file" || el.id === "selected-label") return;
  el.addEventListener("input", () => {
    if (LOGO_CONTROL_IDS.has(el.id)) {
      syncLogoSettings();
      saveSelectedLabel();
    } else {
      saveSelectedLabel();
      syncLabelPicker();
    }
    if (el.id === "spine-auto") syncSpineFreeform();
    if (el.id === "case-layout") syncTracklisting();
    if (el.id === "case-format") syncCaseFormatHint();
    if (el.id === "case-layout" || el.id === "case-format") syncCaseOptions();
    renderSheet();
  });
  el.addEventListener("change", () => {
    if (LOGO_CONTROL_IDS.has(el.id)) {
      syncLogoSettings();
      saveSelectedLabel();
    } else {
      saveSelectedLabel();
      syncLabelPicker();
    }
    if (el.id === "spine-auto") syncSpineFreeform();
    if (el.id === "case-layout") syncTracklisting();
    if (el.id === "case-format") syncCaseFormatHint();
    if (el.id === "case-layout" || el.id === "case-format") syncCaseOptions();
    renderSheet();
  });
});

controls["sheet-mode"].addEventListener("change", syncSheetMode);
controls["sheet-layout"].addEventListener("change", syncSheetMode);

document.getElementById("download-png").addEventListener("click", () => {
  downloadPng();
});

document.getElementById("download-svg").addEventListener("click", () => {
  downloadSvg();
});

document.getElementById("print-pdf").addEventListener("click", () => {
  downloadPdf();
});

document.getElementById("save-project").addEventListener("click", () => {
  saveProject();
});

document.getElementById("load-project").addEventListener("click", () => {
  controls["project-file"].click();
});

controls["project-file"].addEventListener("change", loadProjectFile);

document.getElementById("clear-disc-image").addEventListener("click", () => {
  clearImage("discImage", "disc-image");
});

document.getElementById("clear-case-image").addEventListener("click", () => {
  clearImage("caseImage", "case-image");
});

state.labels = [
  createLabel({ previewIndex: 0 }),
  createLabel({
    album: "Silver Map",
    artist: "Arlo Chen",
    year: "1999",
    tracks: ["01 North Pier", "02 Silver Map", "03 Rooms Above", "04 Broadcast"],
    previewIndex: 1,
  }),
  createLabel({
    album: "Signal Garden",
    artist: "Nia Kade",
    year: "2003",
    tracks: ["01 Folded Signal", "02 Seed Tone", "03 Garden Wall", "04 Receiver"],
    previewIndex: 2,
  }),
  createLabel({
    album: "Late Static",
    artist: "Mika Vale",
    year: "2001",
    tracks: ["01 Late Static", "02 Soft Error", "03 Return Path", "04 Wake"],
    previewIndex: 3,
  }),
  createLabel({
    album: "Neon Civic",
    artist: "Juno Trace",
    year: "2041",
    tracks: ["01 Neon Civic", "02 Glass Arcade", "03 Night Market", "04 Exit Ramp"],
    previewIndex: 4,
  }),
  createLabel({
    album: "Amp Weather",
    artist: "The Satellites",
    year: "2008",
    tracks: ["01 Amp Weather", "02 Feedback Coast", "03 Open Chord", "04 Last Rehearsal"],
    previewIndex: 5,
  }),
];
syncLogoSettings();
syncLabelPicker();
syncLabelControls();
syncSheetMode();
syncSpineFreeform();
syncTracklisting();
syncImageClearButtons();
renderSheet();
