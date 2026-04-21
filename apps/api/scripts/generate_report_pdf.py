import json
import os
import sys

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


def money(value):
    return str(value)


def build_styles():
    styles = getSampleStyleSheet()
    return {
        "title": ParagraphStyle(
            "title",
            parent=styles["Heading1"],
            fontName="Helvetica-Bold",
            fontSize=20,
            leading=24,
            textColor=colors.HexColor("#0f172a"),
            spaceAfter=8,
        ),
        "subtitle": ParagraphStyle(
            "subtitle",
            parent=styles["Normal"],
            fontName="Helvetica",
            fontSize=10,
            leading=14,
            textColor=colors.HexColor("#475569"),
            spaceAfter=10,
        ),
        "section": ParagraphStyle(
            "section",
            parent=styles["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=12,
            leading=16,
            textColor=colors.HexColor("#0f172a"),
            spaceAfter=6,
        ),
        "body": ParagraphStyle(
            "body",
            parent=styles["Normal"],
            fontName="Helvetica",
            fontSize=9,
            leading=13,
            textColor=colors.HexColor("#1f2937"),
        ),
    }


def metric_table(items):
    table = Table(items, colWidths=[60 * mm, 35 * mm, 60 * mm, 35 * mm])
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
                ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
                ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
                ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("PADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    return table


def build_transcript(payload):
    styles = build_styles()
    story = []

    student = payload["student"]
    cumulative = payload["cumulative"]

    story.append(Paragraph("Student Transcript", styles["title"]))
    story.append(
        Paragraph(
            f'Nigerian Institute of Transport Technology - Generated {payload["generatedAt"]}',
            styles["subtitle"],
        )
    )

    story.append(
        metric_table(
            [
                ["Student", student["fullName"], "Matric Number", student["matricNumber"]],
                ["Programme", student["program"], "Department", student["departmentName"]],
                ["CGPA", money(cumulative["cgpa"]), "Classification", cumulative["classification"]],
                ["Credit Units", money(cumulative["totalUnits"]), "Quality Points", money(cumulative["totalGradePoints"])],
            ]
        )
    )
    story.append(Spacer(1, 8 * mm))

    for semester in payload["semesters"]:
        story.append(
            Paragraph(
                f'{semester["session"]} - Semester {semester["semester"]} (GPA {semester["gpa"]})',
                styles["section"],
            )
        )
        rows = [["Course Code", "Course Title", "Unit", "Score", "Grade", "Remark"]]
        for result in semester["results"]:
            rows.append(
                [
                    result["courseCode"],
                    result["courseTitle"],
                    str(result["creditUnit"]),
                    str(result["totalScore"]),
                    result["grade"],
                    result["remark"],
                ]
            )

        table = Table(rows, colWidths=[26 * mm, 70 * mm, 16 * mm, 18 * mm, 18 * mm, 32 * mm])
        table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0f172a")),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                    ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
                    ("FONTSIZE", (0, 0), (-1, -1), 8),
                    ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#cbd5e1")),
                    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f8fafc")]),
                    ("PADDING", (0, 0), (-1, -1), 5),
                ]
            )
        )
        story.append(table)
        story.append(Spacer(1, 7 * mm))

    return story


def build_course_sheet(payload):
    styles = build_styles()
    story = []

    course = payload["course"]
    summary = payload["summary"]

    story.append(Paragraph("Course Result Sheet", styles["title"]))
    story.append(
        Paragraph(
            f'Nigerian Institute of Transport Technology - Generated {payload["generatedAt"]}',
            styles["subtitle"],
        )
    )
    story.append(
        metric_table(
            [
                ["Course", f'{course["courseCode"]} - {course["courseTitle"]}', "Session", payload["session"]],
                ["Department", course["departmentName"], "Semester", str(payload["semester"])],
                ["Registered", str(summary["totalRegistered"]), "Entered", str(summary["totalEntered"])],
                ["Approved", str(summary["approvedCount"]), "Average Score", money(summary["averageScore"])],
            ]
        )
    )
    story.append(Spacer(1, 8 * mm))

    story.append(Paragraph("Result Rows", styles["section"]))
    rows = [["Student", "Matric Number", "CA", "Exam", "Total", "Grade", "Status"]]
    for row in payload["rows"]:
      result = row.get("result")
      rows.append(
          [
              row["student"]["fullName"],
              row["student"]["matricNumber"],
              "" if not result else str(result["caScore"]),
              "" if not result else str(result["examScore"]),
              "" if not result else str(result["totalScore"]),
              "" if not result else result["grade"],
              "pending" if not result else result["status"],
          ]
      )

    table = Table(rows, colWidths=[52 * mm, 34 * mm, 14 * mm, 14 * mm, 16 * mm, 16 * mm, 24 * mm])
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0f172a")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
                ("FONTSIZE", (0, 0), (-1, -1), 8),
                ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#cbd5e1")),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f8fafc")]),
                ("PADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    story.append(table)

    return story


def main():
    if len(sys.argv) != 4:
        raise SystemExit("Usage: generate_report_pdf.py <template> <payload_json> <output_pdf>")

    template, payload_path, output_path = sys.argv[1:4]

    with open(payload_path, "r", encoding="utf-8") as handle:
        payload = json.load(handle)

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    doc = SimpleDocTemplate(
        output_path,
        pagesize=A4,
        leftMargin=15 * mm,
        rightMargin=15 * mm,
        topMargin=15 * mm,
        bottomMargin=15 * mm,
    )

    if template == "transcript":
        story = build_transcript(payload)
    elif template == "course-sheet":
        story = build_course_sheet(payload)
    else:
        raise SystemExit(f"Unsupported template: {template}")

    doc.build(story)


if __name__ == "__main__":
    main()
