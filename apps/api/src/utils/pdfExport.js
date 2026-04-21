/* ─────────────────────────────────────────────────────────
 * PDF Export  –  PDFKit-based (pure Node.js, no Python dep)
 * ───────────────────────────────────────────────────────── */
const PDFDocument = require('pdfkit');
const fs          = require('node:fs');
const path        = require('node:path');

const outputDir = path.join(__dirname, '../../../../output/pdf');
const tempDir   = path.join(__dirname, '../../../../tmp/pdfs');

/* ── Palette ─────────────────────────────────────────────── */
const C = {
  ink950:  '#07111f',
  ink800:  '#1d314d',
  ink500:  '#4a6585',
  sand50:  '#f7f5ef',
  sand200: '#e3d9c1',
  teal500: '#107980',
  white:   '#ffffff',
};

/* ── Low-level helpers ───────────────────────────────────── */

/** Draw a filled rectangle */
function fillRect(doc, x, y, w, h, color) {
  doc.save().rect(x, y, w, h).fill(color).restore();
}

/** Draw a single horizontal line */
function hLine(doc, x, y, w, color = C.sand200) {
  doc
    .save()
    .moveTo(x, y)
    .lineTo(x + w, y)
    .strokeColor(color)
    .lineWidth(0.5)
    .stroke()
    .restore();
}

/** Draw border box (no fill) */
function strokeRect(doc, x, y, w, h, color = C.sand200) {
  doc.save().rect(x, y, w, h).strokeColor(color).lineWidth(0.5).stroke().restore();
}

/* ── Page layout constants ───────────────────────────────── */
const PAGE = { width: 595.28, height: 841.89 };
const MARGIN = { top: 44, right: 36, bottom: 44, left: 36 };
const CONTENT_W = PAGE.width - MARGIN.left - MARGIN.right; // ≈ 523

/* ── Header band ─────────────────────────────────────────── */
function drawPageHeader(doc, title, subtitle) {
  const bh = 72;
  fillRect(doc, 0, 0, PAGE.width, bh, C.ink950);

  // Institution
  doc
    .font('Helvetica-Bold')
    .fontSize(7)
    .fillColor(C.teal500)
    .text('NIGERIAN INSTITUTE OF TRANSPORT TECHNOLOGY', MARGIN.left, 16, {
      characterSpacing: 1.4,
    });

  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(C.white)
    .text(title, MARGIN.left, 28, { continued: false });

  // Subtitle / date aligned right
  doc
    .font('Helvetica')
    .fontSize(8)
    .fillColor('#94a3b8')
    .text(subtitle, MARGIN.left, 54, {
      width: CONTENT_W,
      align: 'right',
    });

  return bh + 10; // cursor Y after header
}

/* ── Info grid (2 × N rows of key/value pairs) ───────────── */
function drawInfoGrid(doc, y, rows) {
  const ROW_H  = 26;
  const COL_W  = CONTENT_W / 2;
  const LABEL_W = COL_W * 0.38;
  const totalH  = rows.length * ROW_H;

  fillRect(doc, MARGIN.left, y, CONTENT_W, totalH, C.sand50);
  strokeRect(doc, MARGIN.left, y, CONTENT_W, totalH);

  rows.forEach((pair, rowIdx) => {
    const ry = y + rowIdx * ROW_H;

    // Row divider
    if (rowIdx > 0) hLine(doc, MARGIN.left, ry, CONTENT_W);

    pair.forEach((cell, colIdx) => {
      const cx = MARGIN.left + colIdx * COL_W;
      // Col divider
      if (colIdx === 1) {
        doc
          .save()
          .moveTo(cx, ry)
          .lineTo(cx, ry + ROW_H)
          .strokeColor(C.sand200)
          .lineWidth(0.5)
          .stroke()
          .restore();
      }

      // Label
      doc
        .font('Helvetica-Bold')
        .fontSize(7)
        .fillColor(C.ink500)
        .text(cell.label.toUpperCase(), cx + 8, ry + 6, { width: LABEL_W, lineBreak: false });

      // Value
      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor(C.ink950)
        .text(String(cell.value ?? '—'), cx + LABEL_W + 4, ry + 5, {
          width: COL_W - LABEL_W - 12,
          lineBreak: false,
        });
    });
  });

  return y + totalH + 18;
}

/* ── Section heading ─────────────────────────────────────── */
function drawSectionHeading(doc, y, text) {
  doc
    .font('Helvetica-Bold')
    .fontSize(9)
    .fillColor(C.ink800)
    .text(text.toUpperCase(), MARGIN.left, y, {
      characterSpacing: 0.9,
      width: CONTENT_W,
    });
  y += 14;
  hLine(doc, MARGIN.left, y, CONTENT_W, C.ink800);
  return y + 6;
}

/* ── Generic table ───────────────────────────────────────── */
/**
 * columns: [{ header, key, width, align? }]
 * rows: array of objects
 */
function drawTable(doc, y, columns, rows, opts = {}) {
  const ROW_H  = opts.rowHeight   || 20;
  const HDR_H  = opts.headerHeight || 22;
  const startX = MARGIN.left;
  const tableW = columns.reduce((s, c) => s + c.width, 0);

  // ── Check for page overflow before drawing ───────────────
  function ensureSpace(needed) {
    if (y + needed > PAGE.height - MARGIN.bottom) {
      doc.addPage();
      drawPageHeader(doc, opts.docTitle || '', opts.docSubtitle || '');
      y = 88;
    }
  }

  ensureSpace(HDR_H + ROW_H);

  // Header row
  fillRect(doc, startX, y, tableW, HDR_H, C.ink950);

  let cx = startX;
  columns.forEach((col) => {
    doc
      .font('Helvetica-Bold')
      .fontSize(7.5)
      .fillColor(C.white)
      .text(col.header.toUpperCase(), cx + 6, y + 7, {
        width: col.width - 12,
        lineBreak: false,
        align: col.align || 'left',
      });
    cx += col.width;
  });

  y += HDR_H;

  // Data rows
  rows.forEach((row, i) => {
    ensureSpace(ROW_H);

    const bg = i % 2 === 0 ? C.white : C.sand50;
    fillRect(doc, startX, y, tableW, ROW_H, bg);
    hLine(doc, startX, y + ROW_H, tableW, C.sand200);

    cx = startX;
    columns.forEach((col) => {
      const val = col.key ? String(row[col.key] ?? '—') : '—';
      doc
        .font('Helvetica')
        .fontSize(8)
        .fillColor(C.ink800)
        .text(val, cx + 6, y + 6, {
          width: col.width - 12,
          lineBreak: false,
          align: col.align || 'left',
        });
      cx += col.width;
    });

    y += ROW_H;
  });

  strokeRect(doc, startX, y - rows.length * ROW_H - HDR_H, tableW, rows.length * ROW_H + HDR_H);

  return y + 16;
}

/* ── Transcript builder ──────────────────────────────────── */
function buildTranscript(doc, payload) {
  const { student, cumulative, semesters, generatedAt } = payload;

  const genDate = new Date(generatedAt).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'long', year: 'numeric',
  });

  let y = drawPageHeader(doc, 'Student Academic Transcript', `Generated: ${genDate}`);

  // Info grid
  y = drawInfoGrid(doc, y, [
    [
      { label: 'Student', value: student.fullName },
      { label: 'Matric Number', value: student.matricNumber },
    ],
    [
      { label: 'Programme', value: student.program },
      { label: 'Department', value: student.departmentName },
    ],
    [
      { label: 'CGPA', value: cumulative.cgpa },
      { label: 'Classification', value: cumulative.classification },
    ],
    [
      { label: 'Credit Units', value: cumulative.totalUnits },
      { label: 'Quality Points', value: cumulative.totalGradePoints },
    ],
  ]);

  // Semester tables
  semesters.forEach((sem) => {
    const semTitle = `${sem.session}  —  Semester ${sem.semester}  (GPA: ${sem.gpa})`;

    if (y > PAGE.height - MARGIN.bottom - 80) {
      doc.addPage();
      y = drawPageHeader(doc, 'Student Academic Transcript', `Continued — ${student.matricNumber}`);
    }

    y = drawSectionHeading(doc, y, semTitle);

    const rows = (sem.results || []).map((r) => ({
      code:   r.courseCode,
      title:  r.courseTitle,
      units:  r.creditUnit,
      score:  r.totalScore,
      grade:  r.grade,
      remark: r.remark || '',
    }));

    y = drawTable(
      doc,
      y,
      [
        { header: 'Code',   key: 'code',   width: 58 },
        { header: 'Course Title', key: 'title',  width: 208 },
        { header: 'Units',  key: 'units',  width: 44,  align: 'center' },
        { header: 'Score',  key: 'score',  width: 50,  align: 'center' },
        { header: 'Grade',  key: 'grade',  width: 44,  align: 'center' },
        { header: 'Remark', key: 'remark', width: 119 },
      ],
      rows,
      {
        docTitle: 'Student Academic Transcript',
        docSubtitle: `Continued — ${student.matricNumber}`,
      },
    );
  });

  // Footer signature block
  if (y > PAGE.height - MARGIN.bottom - 64) {
    doc.addPage();
    y = 56;
  }
  y += 10;
  hLine(doc, MARGIN.left, y, CONTENT_W);
  y += 10;
  doc
    .font('Helvetica')
    .fontSize(7.5)
    .fillColor(C.ink500)
    .text(
      'This transcript is generated from the NITT Academic Portal. Only approved results are included. '
      + 'For certification, request an official stamp from the Registry.',
      MARGIN.left,
      y,
      { width: CONTENT_W, align: 'center' },
    );
}

/* ── Course sheet builder ────────────────────────────────── */
function buildCourseSheet(doc, payload) {
  const { course, session, semester, summary, rows, generatedAt } = payload;

  const genDate = new Date(generatedAt).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'long', year: 'numeric',
  });

  let y = drawPageHeader(doc, 'Course Result Sheet', `Generated: ${genDate}`);

  // Course info grid
  y = drawInfoGrid(doc, y, [
    [
      { label: 'Course', value: `${course.courseCode} — ${course.courseTitle}` },
      { label: 'Department', value: course.departmentName },
    ],
    [
      { label: 'Session', value: session },
      { label: 'Semester', value: semester },
    ],
    [
      { label: 'Registered', value: summary.totalRegistered },
      { label: 'Results Entered', value: summary.totalEntered },
    ],
    [
      { label: 'Approved', value: summary.approvedCount },
      { label: 'Average Score', value: summary.averageScore },
    ],
  ]);

  // Grade distribution (compact row)
  const grades = Object.entries(summary.gradeDistribution || {});
  if (grades.length > 0) {
    y = drawSectionHeading(doc, y, 'Grade Distribution');
    const distRows = grades.map(([grade, count]) => ({ grade, count }));
    y = drawTable(doc, y, [
      { header: 'Grade', key: 'grade', width: 100, align: 'center' },
      { header: 'Count', key: 'count', width: 100, align: 'center' },
    ], distRows);
  }

  // Student result rows
  y = drawSectionHeading(doc, y, 'Student Results');

  const tableRows = rows.map((row) => ({
    name:   row.student?.fullName  || '—',
    matric: row.student?.matricNumber || '—',
    ca:     row.result?.caScore    ?? '—',
    exam:   row.result?.examScore  ?? '—',
    total:  row.result?.totalScore ?? '—',
    grade:  row.result?.grade      ?? '—',
    status: row.result?.status     || 'pending',
  }));

  y = drawTable(
    doc,
    y,
    [
      { header: 'Student',      key: 'name',   width: 160 },
      { header: 'Matric No.',   key: 'matric', width: 108 },
      { header: 'CA',           key: 'ca',     width: 44,  align: 'center' },
      { header: 'Exam',         key: 'exam',   width: 44,  align: 'center' },
      { header: 'Total',        key: 'total',  width: 48,  align: 'center' },
      { header: 'Grade',        key: 'grade',  width: 48,  align: 'center' },
      { header: 'Status',       key: 'status', width: 71 },
    ],
    tableRows,
    {
      docTitle: 'Course Result Sheet',
      docSubtitle: `Continued — ${course.courseCode}`,
    },
  );

  // Footer
  if (y > PAGE.height - MARGIN.bottom - 48) {
    doc.addPage();
    y = 56;
  }
  y += 10;
  hLine(doc, MARGIN.left, y, CONTENT_W);
  y += 10;
  doc
    .font('Helvetica')
    .fontSize(7.5)
    .fillColor(C.ink500)
    .text(
      'This course result sheet is generated from the NITT Academic Portal. '
      + 'Only results processed through the approval workflow are included.',
      MARGIN.left,
      y,
      { width: CONTENT_W, align: 'center' },
    );
}

/* ── Public API ──────────────────────────────────────────── */

/**
 * generatePdf({ template, payload, fileName })
 * → returns the absolute path to the generated PDF file.
 */
function generatePdf({ template, payload, fileName }) {
  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(tempDir,   { recursive: true });

  const outputPath = path.join(outputDir, fileName);

  return new Promise((resolve, reject) => {
    const doc    = new PDFDocument({ size: 'A4', margin: 0, autoFirstPage: true });
    const stream = fs.createWriteStream(outputPath);

    doc.pipe(stream);

    if (template === 'transcript') {
      buildTranscript(doc, payload);
    } else if (template === 'course-sheet') {
      buildCourseSheet(doc, payload);
    } else {
      doc.end();
      return reject(new Error(`Unsupported template: ${template}`));
    }

    doc.end();

    stream.on('finish', () => resolve(outputPath));
    stream.on('error',  reject);
  });
}

/**
 * streamPdf({ template, payload, res })
 * → streams the PDF directly to an HTTP response (no disk write).
 */
function streamPdf({ template, payload, fileName, res }) {
  const doc = new PDFDocument({ size: 'A4', margin: 0, autoFirstPage: true });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

  doc.pipe(res);

  if (template === 'transcript') {
    buildTranscript(doc, payload);
  } else if (template === 'course-sheet') {
    buildCourseSheet(doc, payload);
  } else {
    doc.end();
    throw new Error(`Unsupported template: ${template}`);
  }

  doc.end();
}

module.exports = { generatePdf, streamPdf };
