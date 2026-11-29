import config from "../data/calendarConfig.json" with { type: "json" };
import {
  getMonthGrid,
  getWeekdayLabels,
  isToday,
  MONTH_NAMES,
} from "../utils/calendarUtils.js";

const DEFAULT_MARGIN = 34;
const SCALE = (settings) => (settings.typeScale || 100) / 100;

function color(hex) {
  const value = hex.replace("#", "");
  return [0, 2, 4].map(
    (index) => Number.parseInt(value.slice(index, index + 2), 16) / 255,
  );
}

function pdfString(value) {
  return String(value)
    .replaceAll("\\", "\\\\")
    .replaceAll("(", "\\(")
    .replaceAll(")", "\\)");
}

function drawText(
  commands,
  value,
  x,
  y,
  size,
  { font = "F1", fill = "#202A36", align = "left" } = {},
) {
  const text = pdfString(value);
  const width = String(value).length * size * 0.52;
  const left =
    align === "center" ? x - width / 2 : align === "right" ? x - width : x;
  const [r, g, b] = color(fill);
  commands.push(
    `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg BT /${font} ${size.toFixed(2)} Tf 1 0 0 1 ${left.toFixed(2)} ${y.toFixed(2)} Tm (${text}) Tj ET`,
  );
}

function drawLine(commands, x1, y1, x2, y2, stroke, width = 0.6) {
  const [r, g, b] = color(stroke);
  commands.push(
    `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG ${width.toFixed(2)} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`,
  );
}

function drawRect(commands, x, y, width, height, fill) {
  const [r, g, b] = color(fill);
  commands.push(
    `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg ${x.toFixed(2)} ${y.toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re f`,
  );
}

function themeFor(settings) {
  return config.themesById[settings.theme] || config.themesById.minimal;
}

function dateColor(dayOfWeek, settings, theme) {
  if (dayOfWeek === 0 && settings.highlightSundays) return theme.accent;
  if (dayOfWeek === 6 && settings.highlightSaturdays) return theme.saturday;
  return theme.ink;
}

/** Draw a full-page monthly sheet using the same date grid as the live preview. */
function drawMonthPage(year, month, settings) {
  const page =
    config.pageSizes[settings.orientation] || config.pageSizes.portrait;
  const theme = themeFor(settings);
  const scale = SCALE(settings);
  const margin = DEFAULT_MARGIN;
  const width = page.width;
  const height = page.height;
  const contentWidth = width - margin * 2;
  const headerHeight = settings.orientation === "landscape" ? 86 : 125;
  const headerBottom = height - margin - headerHeight;
  const commands = [];
  const { cells, rowCount, daysInMonth } = getMonthGrid(
    year,
    month,
    settings.weekStartsOn === "monday" ? 1 : 0,
  );
  const weekdays = getWeekdayLabels(settings.weekStartsOn === "monday" ? 1 : 0);
  const titleSize = (settings.orientation === "landscape" ? 34 : 40) * scale;

  drawRect(
    commands,
    margin,
    headerBottom,
    contentWidth,
    headerHeight,
    theme.header,
  );
  drawLine(
    commands,
    margin,
    headerBottom,
    width - margin,
    headerBottom,
    theme.line,
    0.8,
  );
  drawText(
    commands,
    `${String(month + 1).padStart(2, "0")} / ${year}`,
    margin + 2,
    height - margin - 24,
    8.5 * scale,
    { font: "F2", fill: theme.muted },
  );
  drawText(
    commands,
    `${MONTH_NAMES[month]} ${year}`,
    margin + 2,
    height - margin - (settings.orientation === "landscape" ? 61 : 78),
    titleSize,
    { fill: theme.headerInk },
  );
  drawText(
    commands,
    String(month + 1).padStart(2, "0"),
    width - margin - 10,
    headerBottom + 14,
    72 * scale,
    { fill: theme.line, align: "right" },
  );

  const gridTop = headerBottom - 25;
  const weekdayY = gridTop - 16;
  const footerHeight = settings.showFooter ? 30 : 8;
  const notesHeight = settings.showNotes ? 75 : 0;
  const gridBottom = margin + footerHeight + notesHeight;
  const gridHeight = weekdayY - 14 - gridBottom;
  const rowHeight = gridHeight / rowCount;
  const columnWidth = contentWidth / 7;
  weekdays.forEach((weekday, column) => {
    const dayIndex = (settings.weekStartsOn === "monday" ? 1 : 0) + column;
    const headingColor =
      dayIndex % 7 === 0 && settings.highlightSundays
        ? theme.accent
        : dayIndex % 7 === 6 && settings.highlightSaturdays
          ? theme.saturday
          : theme.ink;
    drawText(
      commands,
      weekday.slice(0, 3),
      margin + columnWidth * (column + 0.5),
      weekdayY,
      9 * scale,
      { font: "F2", fill: headingColor, align: "center" },
    );
  });

  if (settings.showGrid) {
    const gridTopLine = weekdayY - 9;
    drawLine(
      commands,
      margin,
      gridTopLine,
      width - margin,
      gridTopLine,
      theme.line,
      0.8,
    );
    for (let row = 0; row <= rowCount; row += 1) {
      const y = gridTopLine - row * rowHeight;
      drawLine(commands, margin, y, width - margin, y, theme.line, 0.55);
    }
    for (let column = 0; column <= 7; column += 1) {
      const x = margin + column * columnWidth;
      drawLine(commands, x, gridTopLine, x, gridBottom, theme.line, 0.45);
    }
  }

  cells.forEach((day, index) => {
    if (day == null) return;
    const column = index % 7;
    const row = Math.floor(index / 7);
    const weekday = ((settings.weekStartsOn === "monday" ? 1 : 0) + column) % 7;
    const x = margin + columnWidth * (column + 0.5);
    const cellTop = weekdayY - 15 - row * rowHeight;
    const y = cellTop - rowHeight / 2;
    const today = settings.highlightToday && isToday(year, month, day);
    drawText(
      commands,
      day,
      x,
      y,
      (settings.orientation === "landscape" ? 15 : 18) * scale,
      {
        font: today ? "F2" : "F1",
        fill: dateColor(weekday, settings, theme),
        align: "center",
      },
    );
    if (today) drawRect(commands, x - 1.5, y - 5, 3, 3, theme.headerInk);
  });

  if (settings.showNotes) {
    const notesTop = margin + footerHeight + notesHeight;
    drawText(
      commands,
      "NOTES / MONTHLY GOALS",
      margin,
      notesTop - 13,
      7.5 * scale,
      { font: "F2", fill: theme.muted },
    );
    for (let line = 0; line < 3; line += 1) {
      const y = notesTop - 30 - line * 14;
      drawLine(commands, margin, y, width - margin, y, theme.line, 0.5);
    }
  }

  if (settings.showFooter) {
    const start = settings.weekStartsOn === "monday" ? "Monday" : "Sunday";
    drawLine(
      commands,
      margin,
      margin + 18,
      width - margin,
      margin + 18,
      theme.line,
      0.65,
    );
    drawText(commands, `${start} start`, margin, margin + 6, 7 * scale, {
      fill: theme.muted,
    });
    drawText(
      commands,
      `${daysInMonth} days`,
      width - margin,
      margin + 6,
      7 * scale,
      { fill: theme.muted, align: "right" },
    );
  }

  return commands.join("\n");
}

function drawCompactMonth(
  commands,
  year,
  month,
  settings,
  x,
  top,
  width,
  height,
) {
  const theme = themeFor(settings);
  const scale = SCALE(settings);
  const weekStartsOn = settings.weekStartsOn === "monday" ? 1 : 0;
  const { cells, rowCount } = getMonthGrid(year, month, weekStartsOn);
  const weekdays = getWeekdayLabels(weekStartsOn);
  const titleSize = (settings.orientation === "landscape" ? 8.4 : 9.2) * scale;
  const dateSize = (settings.orientation === "landscape" ? 6.8 : 7.8) * scale;
  const weekdaySize =
    (settings.orientation === "landscape" ? 5.6 : 6.4) * scale;
  const headingY = top - titleSize;
  const labelY = top - 22;
  const gridTop = labelY - 7;
  const gridBottom = top - height + 3;
  const columnWidth = width / 7;
  const rowHeight = (gridTop - gridBottom) / rowCount;

  drawText(commands, MONTH_NAMES[month], x, headingY, titleSize, {
    font: "F2",
    fill: theme.ink,
  });
  drawText(commands, String(year), x + width, headingY, titleSize - 0.4, {
    fill: theme.muted,
    align: "right",
  });
  drawLine(commands, x, labelY - 4, x + width, labelY - 4, theme.line, 0.45);

  weekdays.forEach((weekday, column) => {
    const weekdayIndex = (weekStartsOn + column) % 7;
    drawText(
      commands,
      weekday.slice(0, 1),
      x + columnWidth * (column + 0.5),
      labelY,
      weekdaySize,
      {
        font: "F2",
        fill: dateColor(weekdayIndex, settings, theme),
        align: "center",
      },
    );
  });

  if (settings.showGrid) {
    for (let row = 1; row < rowCount; row += 1) {
      const y = gridTop - row * rowHeight;
      drawLine(commands, x, y, x + width, y, theme.line, 0.25);
    }
  }

  cells.forEach((day, index) => {
    if (day == null) return;
    const column = index % 7;
    const row = Math.floor(index / 7);
    const weekday = (weekStartsOn + column) % 7;
    const today = settings.highlightToday && isToday(year, month, day);
    const y = gridTop - row * rowHeight - rowHeight / 2 - dateSize * 0.32;
    drawText(commands, day, x + columnWidth * (column + 0.5), y, dateSize, {
      font: today ? "F2" : "F1",
      fill: dateColor(weekday, settings, theme),
      align: "center",
    });
    if (today)
      drawRect(
        commands,
        x + columnWidth * (column + 0.5) - 1,
        y - 2,
        2,
        2,
        theme.headerInk,
      );
  });
}

function drawYearOverviewPage(year, settings) {
  const page =
    config.pageSizes[settings.orientation] || config.pageSizes.landscape;
  const theme = themeFor(settings);
  const margin = 30;
  const width = page.width;
  const height = page.height;
  const columns = settings.orientation === "portrait" ? 2 : 3;
  const rows = 12 / columns;
  const gapX = settings.orientation === "portrait" ? 16 : 14;
  const gapY = settings.orientation === "portrait" ? 9 : 11;
  const contentWidth = width - margin * 2;
  const headingHeight = 40;
  const footerHeight = settings.showFooter ? 21 : 0;
  const gridTop = height - margin - headingHeight;
  const gridBottom = margin + footerHeight;
  const cellWidth = (contentWidth - (columns - 1) * gapX) / columns;
  const cellHeight = (gridTop - gridBottom - (rows - 1) * gapY) / rows;
  const commands = [];

  drawText(
    commands,
    "MY VISUALS / YEAR AT A GLANCE",
    margin,
    height - margin - 10,
    7.2,
    { font: "F2", fill: theme.muted },
  );
  drawText(commands, year, width - margin, height - margin - 12, 20, {
    font: "F2",
    fill: theme.ink,
    align: "right",
  });
  drawLine(
    commands,
    margin,
    gridTop,
    width - margin,
    gridTop,
    theme.line,
    0.75,
  );

  for (let month = 0; month < 12; month += 1) {
    const column = month % columns;
    const row = Math.floor(month / columns);
    const x = margin + column * (cellWidth + gapX);
    const top = gridTop - 9 - row * (cellHeight + gapY);
    drawCompactMonth(
      commands,
      year,
      month,
      settings,
      x,
      top,
      cellWidth,
      cellHeight,
    );
  }

  if (settings.showFooter) {
    const markers = [];
    if (settings.highlightSundays) markers.push("Sunday accent");
    if (settings.highlightSaturdays) markers.push("Saturday accent");
    if (settings.highlightToday) markers.push("Today marker");
    drawLine(
      commands,
      margin,
      margin + 14,
      width - margin,
      margin + 14,
      theme.line,
      0.5,
    );
    drawText(commands, markers.join(" | "), margin, margin + 4, 6.2, {
      fill: theme.muted,
    });
    drawText(commands, "my_Visuals", width - margin, margin + 4, 6.2, {
      fill: theme.muted,
      align: "right",
    });
  }

  return commands.join("\n");
}

function makePdf(pageStreams, pageSize) {
  const objects = [];
  const addObject = (content = "") => {
    objects.push(content);
    return objects.length;
  };
  const catalogId = addObject();
  const pagesId = addObject();
  const regularFontId = addObject(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
  );
  const boldFontId = addObject(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
  );
  const pageIds = [];

  pageStreams.forEach((stream) => {
    const pageId = addObject();
    const streamId = addObject(
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    );
    pageIds.push(pageId);
    objects[pageId - 1] =
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageSize.width} ${pageSize.height}] /Resources << /Font << /F1 ${regularFontId} 0 R /F2 ${boldFontId} 0 R >> >> /Contents ${streamId} 0 R >>`;
  });

  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] =
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;

  // PDF streams and labels stay ASCII so string offsets are also byte offsets in the xref table.
  let document = "%PDF-1.4\n%Calendar PDF generated in the browser\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(document.length);
    document += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = document.length;
  document += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    document += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  document += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return new Blob([document], { type: "application/pdf" });
}

/** Build a downloadable PDF blob without relying on the browser print dialog. */
export function createCalendarPdf({ year, month, settings }) {
  const pageSize =
    config.pageSizes[settings.orientation] || config.pageSizes.portrait;
  const pageStreams =
    settings.mode === "year-pages"
      ? config.months.map((_, index) => drawMonthPage(year, index, settings))
      : settings.mode === "year-overview"
        ? [drawYearOverviewPage(year, settings)]
        : [drawMonthPage(year, month, settings)];
  return makePdf(pageStreams, pageSize);
}

/** Start a browser download from the generated PDF blob and clean up its URL. */
export function downloadCalendarPdf(data) {
  const blob = createCalendarPdf(data);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const { year, month, settings } = data;
  const name =
    settings.mode === "year-pages"
      ? `${year}-calendar.pdf`
      : settings.mode === "year-overview"
        ? `${year}-calendar-overview.pdf`
        : `${year}-${String(month + 1).padStart(2, "0")}-${MONTH_NAMES[month].toLowerCase()}.pdf`;

  link.href = url;
  link.download = name;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
