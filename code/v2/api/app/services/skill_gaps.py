"""Skill gap calculation (BR-40 to BR-46). One calculation serves every view.

Results are worked out on each request from current data and never stored.
Queries are batched for the whole list of people, not run once per person.
"""

from collections import defaultdict

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.errors import not_found
from app.models import (
    Assignment,
    JobRoleSkill,
    Skill,
    TrainingProgram,
    User,
    UserJobRole,
    UserSkill,
    program_skills,
)
from app.schemas import (
    CommonGap,
    GapOverview,
    GapReport,
    GapState,
    GapSummary,
    PersonGapRow,
    SkillGapOut,
    SuggestedProgram,
    UserOut,
)
from app.services import team


def _calculate(db: Session, users: list[User]) -> dict[int, tuple[GapState, list[SkillGapOut]]]:
    results: dict[int, tuple[GapState, list[SkillGapOut]]] = {
        user.id: (GapState.NO_JOB_ROLE, []) for user in users
    }
    if not users:
        return results
    user_ids = list(results)

    role_of = dict(
        db.execute(
            select(UserJobRole.user_id, UserJobRole.job_role_id).where(
                UserJobRole.user_id.in_(user_ids)
            )
        ).all()
    )
    required: dict[int, list] = defaultdict(list)
    if role_of:
        rows = db.execute(
            select(
                JobRoleSkill.job_role_id,
                JobRoleSkill.skill_id,
                JobRoleSkill.minimum_level,
                Skill.name,
            )
            .join(Skill, Skill.id == JobRoleSkill.skill_id)
            .where(JobRoleSkill.job_role_id.in_(set(role_of.values())))
            .order_by(func.lower(Skill.name), Skill.id)
        ).all()
        for row in rows:
            required[row.job_role_id].append(row)

    required_skill_ids = {row.skill_id for rows in required.values() for row in rows}
    levels: dict[tuple[int, int], object] = {}
    if required_skill_ids:
        for row in db.execute(
            select(UserSkill.user_id, UserSkill.skill_id, UserSkill.level).where(
                UserSkill.user_id.in_(user_ids), UserSkill.skill_id.in_(required_skill_ids)
            )
        ):
            levels[(row.user_id, row.skill_id)] = row.level

    # First pass: met or gap for each required skill of each person.
    drafts: dict[int, list[tuple]] = {}
    gap_skill_ids: set[int] = set()
    for user_id in user_ids:
        role_id = role_of.get(user_id)
        if role_id is None:
            continue
        rows = required.get(role_id, [])
        if not rows:
            results[user_id] = (GapState.NO_REQUIRED_SKILLS, [])
            continue
        items = []
        for row in rows:
            current = levels.get((user_id, row.skill_id))
            met = current is not None and current.rank >= row.minimum_level.rank
            if not met:
                gap_skill_ids.add(row.skill_id)
            items.append((row, current, met))
        drafts[user_id] = items

    # Suggestions: active programs linked to a gap skill, with this person's status.
    programs_for: dict[int, list[tuple[int, str]]] = defaultdict(list)
    status_of: dict[tuple[int, int], object] = {}
    if gap_skill_ids:
        for row in db.execute(
            select(program_skills.c.skill_id, TrainingProgram.id, TrainingProgram.title)
            .join(TrainingProgram, TrainingProgram.id == program_skills.c.program_id)
            .where(
                program_skills.c.skill_id.in_(gap_skill_ids),
                TrainingProgram.is_active.is_(True),
            )
            .order_by(func.lower(TrainingProgram.title), TrainingProgram.id)
        ):
            programs_for[row.skill_id].append((row.id, row.title))
        program_ids = {pid for options in programs_for.values() for pid, _ in options}
        if program_ids:
            for row in db.execute(
                select(Assignment.user_id, Assignment.program_id, Assignment.status).where(
                    Assignment.user_id.in_(list(drafts)),
                    Assignment.program_id.in_(program_ids),
                )
            ):
                status_of[(row.user_id, row.program_id)] = row.status

    for user_id, items in drafts.items():
        skills = [
            SkillGapOut(
                skill_id=row.skill_id,
                skill_name=row.name,
                required_level=row.minimum_level,
                current_level=current,
                met=met,
                programs=[]
                if met
                else [
                    SuggestedProgram(
                        id=program_id,
                        title=title,
                        assignment_status=status_of.get((user_id, program_id)),
                    )
                    for program_id, title in programs_for.get(row.skill_id, [])
                ],
            )
            for row, current, met in items
        ]
        results[user_id] = (GapState.COMPARED, skills)
    return results


def get_report(db: Session, user: User) -> GapReport:
    state, skills = _calculate(db, [user])[user.id]
    return GapReport(employee=UserOut.model_validate(user), state=state, skills=skills)


def get_overview(db: Session, users: list[User]) -> GapOverview:
    results = _calculate(db, users)
    rows: list[PersonGapRow] = []
    short_counts: dict[int, int] = defaultdict(int)
    names: dict[int, str] = {}
    compared = meeting_all = 0
    for user in sorted(users, key=lambda item: (item.full_name.casefold(), item.id)):
        state, skills = results[user.id]
        gaps = [item for item in skills if not item.met]
        rows.append(
            PersonGapRow(
                user_id=user.id,
                full_name=user.full_name,
                job_role_name=user.job_role_name,
                state=state,
                required_count=len(skills),
                gap_count=len(gaps),
            )
        )
        if state != GapState.COMPARED:
            continue
        compared += 1
        if not gaps:
            meeting_all += 1
        for item in gaps:
            short_counts[item.skill_id] += 1
            names[item.skill_id] = item.skill_name
    common = sorted(
        (
            CommonGap(skill_id=skill_id, skill_name=names[skill_id], people_short=count)
            for skill_id, count in short_counts.items()
        ),
        key=lambda item: (-item.people_short, item.skill_name.casefold()),
    )
    return GapOverview(
        summary=GapSummary(people_compared=compared, meeting_all=meeting_all, common_gaps=common),
        people=rows,
    )


def get_team_overview(db: Session, manager: User) -> GapOverview:
    return get_overview(db, team.list_direct_reports(db, manager))


def get_team_member_report(db: Session, manager: User, employee_id: int) -> GapReport:
    return get_report(db, team.get_report(db, manager, employee_id))


def get_organisation_overview(db: Session) -> GapOverview:
    return get_overview(db, list(db.scalars(select(User).where(User.is_active.is_(True)))))


def get_organisation_member_report(db: Session, user_id: int) -> GapReport:
    user = db.get(User, user_id)
    if user is None or not user.is_active:
        raise not_found("Employee")
    return get_report(db, user)
