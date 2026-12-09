from datetime import datetime

from pydantic import BaseModel, ConfigDict


class CertificateOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    certificate_code: str
    course_id: int
    course_title: str
    learner_name: str
    issued_at: datetime
