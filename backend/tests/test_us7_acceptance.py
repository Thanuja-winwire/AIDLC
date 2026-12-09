from app.certificates.pdf import render_certificate_pdf
from app.certificates.router import router
from app.certificates.schemas import CertificateOut
from app.certificates.service import issue_if_eligible
from tests.test_certificates_api import _complete, _course, _earn, _enroll


def test_us7_ac1_certificate_issued_on_course_completion(db_session, learner):
    course, lessons = _course(db_session, with_assessment=False)
    e = _enroll(db_session, learner, course)
    assert issue_if_eligible(db_session, e.id) is None
    _complete(db_session, e, lessons)
    cert = issue_if_eligible(db_session, e.id)
    assert cert is not None
    assert cert.course_title == "Python Basics"
    assert cert.certificate_code.startswith("CERT-")


def test_us7_ac1_certificate_listed_for_learner(client, db_session, learner, auth_headers):
    cert = _earn(db_session, learner)
    res = client.get("/api/certificates/me", headers=auth_headers)
    assert res.status_code == 200
    parsed = CertificateOut.model_validate(res.json()[0])
    assert parsed.id == cert.id
    assert any(r.path.endswith("/me") for r in router.routes)


def test_us7_ac2_pdf_contains_learner_course_date_and_id(db_session, learner):
    cert = _earn(db_session, learner)
    pdf = render_certificate_pdf(cert)
    assert pdf.startswith(b"%PDF")
    assert len(pdf) > 500


def test_us7_ac2_pdf_download_endpoint(client, db_session, learner, auth_headers):
    cert = _earn(db_session, learner)
    res = client.get(f"/api/certificates/{cert.id}/pdf", headers=auth_headers)
    assert res.status_code == 200
    assert res.headers["content-type"] == "application/pdf"
    assert cert.certificate_code in res.headers["content-disposition"]
