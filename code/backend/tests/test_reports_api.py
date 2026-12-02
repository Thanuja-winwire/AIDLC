def _stages(client, h):
    return {s["name"]: s["id"] for s in client.get("/api/pipeline/stages", headers=h).json()}


def _lead(client, h, value):
    return client.post("/api/leads", json={"name": "L", "estimated_value": value}, headers=h).json()


def _move(client, h, lead, stage_id):
    assert client.post(f"/api/pipeline/leads/{lead['id']}/move", json={"stage_id": stage_id}, headers=h).status_code == 200


def test_summary_metrics(client, exec1_h):
    st = _stages(client, exec1_h)
    a, b, c, d = (_lead(client, exec1_h, v) for v in (1000, 500, 300, 200))
    _move(client, exec1_h, a, st["Won"])
    _move(client, exec1_h, b, st["Won"])
    _move(client, exec1_h, c, st["Lost"])
    client.post(f"/api/leads/{d['id']}/convert", headers=exec1_h)
    client.post("/api/interactions", json={"type": "note", "summary": "x", "lead_id": a["id"]}, headers=exec1_h)
    s = client.get("/api/reports/summary", headers=exec1_h).json()
    assert s["leads_created"] == 4
    assert s["leads_won"] == 2 and s["leads_lost"] == 1
    assert s["conversion_rate"] == 66.7
    assert s["won_revenue"] == 1500
    assert s["pipeline_value"] == 0  # converted/won/lost leads are not open
    assert s["interactions_logged"] == 1


def test_pipeline_value_counts_open_only(client, exec1_h):
    _lead(client, exec1_h, 400)
    assert client.get("/api/reports/summary", headers=exec1_h).json()["pipeline_value"] == 400


def test_conversion_rate_zero_when_nothing_closed(client, exec1_h):
    _lead(client, exec1_h, 1)
    assert client.get("/api/reports/summary", headers=exec1_h).json()["conversion_rate"] == 0


def test_date_range_validation_and_exclusion(client, exec1_h):
    _lead(client, exec1_h, 1)
    bad = client.get("/api/reports/summary", params={"date_from": "2030-02-01", "date_to": "2030-01-01"}, headers=exec1_h)
    assert bad.status_code == 400
    old = client.get("/api/reports/summary", params={"date_from": "2020-01-01", "date_to": "2020-01-31"}, headers=exec1_h)
    assert old.json()["leads_created"] == 0


def test_admin_summary_and_breakdown(client, exec1_h, exec2_h, admin_h, exec1):
    _lead(client, exec1_h, 10)
    _lead(client, exec2_h, 20)
    assert client.get("/api/reports/summary", headers=admin_h).json()["leads_created"] == 2
    one = client.get("/api/reports/summary", params={"executive_id": exec1.id}, headers=admin_h).json()
    assert one["leads_created"] == 1
    rows = client.get("/api/reports/breakdown", headers=admin_h).json()
    assert len(rows) == 2 and {r["executive_name"] for r in rows} == {"Exec One", "Exec Two"}
    # Executives ignore executive_id.
    mine = client.get("/api/reports/summary", params={"executive_id": exec1.id}, headers=exec2_h).json()
    assert mine["leads_created"] == 1


def test_csv_export(client, exec1_h, admin_h):
    _lead(client, exec1_h, 10)
    r = client.get("/api/reports/export", headers=exec1_h)
    assert r.status_code == 200 and r.headers["content-type"].startswith("text/csv")
    lines = r.text.strip().splitlines()
    assert lines[0].startswith("executive,leads_created") and len(lines) == 2
    admin_lines = client.get("/api/reports/export", headers=admin_h).text.strip().splitlines()
    assert len(admin_lines) == 2  # header + the one executive


def test_dashboard(client, exec1_h):
    _lead(client, exec1_h, 10)
    d = client.get("/api/dashboard", headers=exec1_h).json()
    assert set(d) == {"pipeline", "reminders", "recent_interactions", "metrics"}
    assert len(d["pipeline"]) == 7 and d["metrics"]["leads_created"] == 1
    assert set(d["reminders"]) == {"due_today", "overdue"}
