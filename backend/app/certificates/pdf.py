from io import BytesIO

from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfgen import canvas

from app.models import Certificate


def render_certificate_pdf(cert: Certificate) -> bytes:
    buf = BytesIO()
    width, height = landscape(A4)
    c = canvas.Canvas(buf, pagesize=landscape(A4))
    c.setTitle(f"Certificate {cert.certificate_code}")

    c.setStrokeColorRGB(0.31, 0.27, 0.9)
    c.setLineWidth(4)
    c.rect(30, 30, width - 60, height - 60)

    c.setFillColorRGB(0.12, 0.16, 0.23)
    c.setFont("Helvetica-Bold", 34)
    c.drawCentredString(width / 2, height - 130, "Certificate of Completion")
    c.setFont("Helvetica", 16)
    c.drawCentredString(width / 2, height - 190, "This certifies that")
    c.setFont("Helvetica-Bold", 28)
    c.drawCentredString(width / 2, height - 240, cert.learner_name)
    c.setFont("Helvetica", 16)
    c.drawCentredString(width / 2, height - 290, "has successfully completed the course")
    c.setFont("Helvetica-Bold", 22)
    c.drawCentredString(width / 2, height - 335, cert.course_title)
    c.setFont("Helvetica", 14)
    c.drawCentredString(
        width / 2, height - 400, f"Issued on {cert.issued_at.strftime('%d %B %Y')}"
    )
    c.setFont("Helvetica", 11)
    c.drawCentredString(width / 2, 70, f"Certificate ID: {cert.certificate_code}")
    c.showPage()
    c.save()
    return buf.getvalue()
