import json
import textwrap
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "src" / "data"
OUT = ROOT / "public" / "cv" / "Siva-B-CV.pdf"
OUT.parent.mkdir(parents=True, exist_ok=True)


def pdf_escape(text: str) -> str:
    replacements = {
        "\u2013": "-",
        "\u2014": "--",
        "\u2018": "'",
        "\u2019": "'",
        "\u201c": '"',
        "\u201d": '"',
        "\u00d7": "x",
        "\u00b7": "|",
        "\u2022": "-",
        "\u00a0": " ",
        "\u2026": "...",
    }
    for src, dst in replacements.items():
        text = text.replace(src, dst)
    text = text.encode("latin-1", "replace").decode("latin-1")
    return text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


class PDFBuilder:
    def __init__(self, width=595.28, height=841.89, margin=46):
        self.width = width
        self.height = height
        self.margin = margin
        self.pages = []
        self.y = height - margin
        self.new_page()

    def new_page(self):
        self.pages.append([])
        self.y = self.height - self.margin

    def ensure_space(self, needed: float):
        if self.y - needed < self.margin:
            self.new_page()

    def line(self, x1, y1, x2, y2, width=0.6, gray=0.25):
        self.pages[-1].append(
            f"{gray:.2f} G {width:.2f} w {x1:.2f} {y1:.2f} m {x2:.2f} {y2:.2f} l S"
        )

    def draw_text(self, x, y, text, font="F1", size=9.5, gray=0.1):
        escaped = pdf_escape(text)
        self.pages[-1].append(
            f"BT /{font} {size:.2f} Tf {gray:.2f} g 1 0 0 1 {x:.2f} {y:.2f} Tm ({escaped}) Tj ET"
        )

    def write_wrapped(self, text, font="F1", size=9.2, lead=12.6, indent=0, max_chars=96, gray=0.12):
        lines = textwrap.wrap(text, width=max_chars) or [""]
        for ln in lines:
            self.ensure_space(lead)
            self.draw_text(self.margin + indent, self.y, ln, font=font, size=size, gray=gray)
            self.y -= lead

    def section_heading(self, title: str):
        self.ensure_space(32)
        self.y -= 8
        self.draw_text(self.margin, self.y, title.upper(), font="F2", size=9.5, gray=0.05)
        self.y -= 4.5
        self.line(self.margin, self.y, self.width - self.margin, self.y, width=0.8, gray=0.15)
        self.y -= 13

    def spacer(self, pts=6):
        self.y -= pts

    def save(self, path: Path):
        objects = []

        def add_obj(body: bytes) -> int:
            objects.append(body)
            return len(objects)

        catalog_id = add_obj(b"")  # placeholder
        pages_id = add_obj(b"")  # placeholder
        f1 = add_obj(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
        f2 = add_obj(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>")
        f3 = add_obj(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique >>")

        page_ids = []
        total_pages = len(self.pages)
        for idx, cmds in enumerate(self.pages, start=1):
            footer = f"Siva B. | Academic CV | siva.psynexus.com | Page {idx} of {total_pages}"
            cmds.append(
                f"BT /F1 7.5 Tf 0.45 g 1 0 0 1 {self.margin:.2f} 24.00 Tm ({pdf_escape(footer)}) Tj ET"
            )
            stream = "\n".join(cmds).encode("latin-1")
            content_id = add_obj(
                f"<< /Length {len(stream)} >>\nstream\n".encode("latin-1")
                + stream
                + b"\nendstream"
            )
            page_id = add_obj(
                f"<< /Type /Page /Parent {pages_id} 0 R "
                f"/MediaBox [0 0 {self.width:.2f} {self.height:.2f}] "
                f"/Resources << /Font << /F1 {f1} 0 R /F2 {f2} 0 R /F3 {f3} 0 R >> >> "
                f"/Contents {content_id} 0 R >>".encode("latin-1")
            )
            page_ids.append(page_id)

        kids = " ".join(f"{pid} 0 R" for pid in page_ids)
        objects[pages_id - 1] = f"<< /Type /Pages /Kids [{kids}] /Count {len(page_ids)} >>".encode("latin-1")
        objects[catalog_id - 1] = f"<< /Type /Catalog /Pages {pages_id} 0 R >>".encode("latin-1")

        out = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
        offsets = [0]
        for i, body in enumerate(objects, start=1):
            offsets.append(len(out))
            out.extend(f"{i} 0 obj\n".encode("latin-1"))
            out.extend(body)
            out.extend(b"\nendobj\n")

        xref_pos = len(out)
        out.extend(f"xref\n0 {len(objects) + 1}\n".encode("latin-1"))
        out.extend(b"0000000000 65535 f \n")
        for off in offsets[1:]:
            out.extend(f"{off:010d} 00000 n \n".encode("latin-1"))

        out.extend(
            f"trailer\n<< /Size {len(objects) + 1} /Root {catalog_id} 0 R >>\n"
            f"startxref\n{xref_pos}\n%%EOF\n".encode("latin-1")
        )
        path.write_bytes(out)


def main():
    profile = json.loads((DATA / "profile.json").read_text(encoding="utf-8"))
    journey = json.loads((DATA / "journey.json").read_text(encoding="utf-8"))
    research = json.loads((DATA / "research.json").read_text(encoding="utf-8"))
    pubs = json.loads((DATA / "publications.json").read_text(encoding="utf-8"))
    teaching = json.loads((DATA / "teaching.json").read_text(encoding="utf-8"))
    ach = json.loads((DATA / "achievements.json").read_text(encoding="utf-8"))

    pdf = PDFBuilder()

    # Header
    pdf.draw_text(pdf.margin, pdf.y, profile["identity"]["displayName"], font="F2", size=20, gray=0.05)
    pdf.y -= 17
    pdf.draw_text(
        pdf.margin,
        pdf.y,
        f"{profile['identity']['role']} | {profile['identity']['affiliation']}",
        font="F3",
        size=10,
        gray=0.22,
    )
    pdf.y -= 14
    pdf.draw_text(
        pdf.margin,
        pdf.y,
        f"Email: {profile['contact']['email']}  |  Phone: {profile['contact']['phone']}  |  Web: https://siva.psynexus.com",
        font="F1",
        size=8.5,
        gray=0.3,
    )
    pdf.y -= 8
    pdf.line(pdf.margin, pdf.y, pdf.width - pdf.margin, pdf.y, width=1.1, gray=0.08)
    pdf.y -= 10

    # Work Experience
    pdf.section_heading("Work Experience")
    for item in journey["experience"]:
        pdf.ensure_space(40)
        pdf.draw_text(pdf.margin, pdf.y, f"{item['organization']} | {item['title']}", font="F2", size=9.4, gray=0.05)
        pdf.draw_text(pdf.width - pdf.margin - len(item["period"]) * 4.5, pdf.y, item["period"], font="F3", size=8.3, gray=0.28)
        pdf.y -= 12.5
        for h in item["highlights"]:
            pdf.write_wrapped(f"- {h}", size=8.8, lead=11.8, indent=8, max_chars=96, gray=0.15)
        if item.get("subjects"):
            pdf.write_wrapped(
                "Subjects handled: " + ", ".join(item["subjects"]),
                font="F3",
                size=8.4,
                lead=11.4,
                indent=8,
                max_chars=96,
                gray=0.25,
            )
        pdf.spacer(5)

    # Education
    pdf.section_heading("Education")
    for edu in journey["education"]:
        pdf.ensure_space(28)
        pdf.draw_text(pdf.margin, pdf.y, f"{edu['title']} ({edu['status']})", font="F2", size=9.4, gray=0.05)
        pdf.draw_text(pdf.width - pdf.margin - len(edu["period"]) * 4.5, pdf.y, edu["period"], font="F3", size=8.3, gray=0.28)
        pdf.y -= 12
        pdf.write_wrapped(edu["organization"], font="F3", size=8.8, lead=11.5, indent=8, max_chars=96, gray=0.2)
        pdf.spacer(4)

    # Research Interests & Skills
    pdf.section_heading("Research Interests")
    interests_line = " | ".join(i["title"] for i in research["interests"])
    pdf.write_wrapped(interests_line, font="F1", size=9.0, lead=12.0, max_chars=96)

    pdf.section_heading("Skills")
    for group in research["skills"]:
        pdf.write_wrapped(f"{group['category']}: " + ", ".join(group["items"]), font="F1", size=8.6, lead=11.6, max_chars=98)
        pdf.spacer(2)

    # Awards
    pdf.section_heading("Awards and Recognitions")
    for award in ach["awards"]:
        pdf.write_wrapped(f"- {award['title']} ({', '.join(award['dates'])}) -- {award['summary']}", size=8.7, lead=11.8, indent=4, max_chars=96)
        pdf.spacer(2)

    # Publications
    pdf.section_heading("Research Publications")
    for pub in pubs:
        pdf.write_wrapped(pub["citation"], size=8.6, lead=11.6, indent=4, max_chars=98)
        pdf.spacer(3)

    # Courses & Certifications
    pdf.section_heading("Specialized Courses")
    for c in ach["courses"]:
        pdf.write_wrapped(f"- {c['title']} ({c['date']}) -- {c['summary']}", size=8.6, lead=11.6, indent=4, max_chars=96)
        pdf.spacer(2)

    pdf.section_heading("Certifications, Workshops & Symposia")
    for c in ach["certifications"]:
        pdf.write_wrapped(f"- {c['title']} -- {c['issuer']} ({c['date']})", size=8.4, lead=11.2, indent=4, max_chars=98)

    # Invited Talks
    pdf.section_heading("Invited Talks and Workshops Conducted")
    for t in teaching["talks"]:
        pdf.write_wrapped(f"- {t['role']} - {t['title']}, {t['venue']} ({t['date']})", size=8.6, lead=11.5, indent=4, max_chars=96)

    # Conferences
    pdf.section_heading("Conferences")
    for c in teaching["conferences"]:
        pdf.write_wrapped(f"- {c['title']} [{c['kind']}, {c['level']}] -- {c['event']}, {c['organizer']} ({c['date']})", size=8.4, lead=11.2, indent=4, max_chars=98)

    # Memberships & Reviewing
    pdf.section_heading("Memberships & Ad Hoc Reviewer")
    for m in ach["memberships"]:
        pdf.write_wrapped(f"- {m['name']} ({m['acronym']}) - {m['status']}", size=8.7, lead=11.6, indent=4)
    pdf.spacer(3)
    for r in ach["reviewing"]:
        pdf.write_wrapped(f"- {r['journal']} ({r['publisher']}, {r['indexing']}) - {r['role']}", size=8.7, lead=11.6, indent=4)

    # Profiles & Reference
    pdf.section_heading("Academic Profiles")
    for p in profile["contact"]["profiles"]:
        pdf.write_wrapped(f"- {p['label']}: {p['url']}", size=8.5, lead=11.4, indent=4, max_chars=104)

    pdf.section_heading("Reference")
    ref = profile["reference"]
    pdf.write_wrapped(
        f"{ref['name']}, {ref['role']}, {ref['department']}, {ref['institution']} | "
        f"Phone: {ref['phone']} | Email: {ref['email']}",
        size=8.6,
        lead=11.6,
        max_chars=96,
    )

    pdf.save(OUT)
    print(f"Generated {OUT} ({OUT.stat().st_size} bytes, {len(pdf.pages)} pages)")


if __name__ == "__main__":
    main()
