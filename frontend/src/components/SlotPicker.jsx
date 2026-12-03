import React, { useEffect, useState } from "react";
import { api } from "../api.js";

const todayIso = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const field = { display: "flex", flexDirection: "column", gap: 4, marginBottom: 12 };
const inputStyle = {
  padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: 6, fontSize: 14,
};
const errStyle = { color: "#b91c1c", fontSize: 13 };

/**
 * Pickup/delivery date + slot chooser.
 * Calls onChange({pickup_date, pickup_slot_id, delivery_date, delivery_slot_id, valid}).
 */
export default function SlotPicker({ onChange }) {
  const [slots, setSlots] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [value, setValue] = useState({
    pickup_date: "", pickup_slot_id: "", delivery_date: "", delivery_slot_id: "",
  });
  const today = todayIso();

  useEffect(() => {
    let alive = true;
    api("/slots?active_only=true")
      .then((s) => alive && setSlots((s || []).filter((x) => x.is_active !== false)))
      .catch((e) => alive && setLoadError(e.message || "Could not load slots"));
    return () => {
      alive = false;
    };
  }, []);

  const errors = {};
  if (value.pickup_date && value.pickup_date < today) errors.pickup = "Pickup date cannot be in the past";
  if (value.delivery_date && value.delivery_date < today) errors.delivery = "Delivery date cannot be in the past";
  else if (value.pickup_date && value.delivery_date && value.delivery_date < value.pickup_date)
    errors.delivery = "Delivery date cannot be before pickup date";

  const valid =
    Object.values(value).every((v) => v !== "") && Object.keys(errors).length === 0;

  useEffect(() => {
    if (onChange) {
      onChange({
        ...value,
        pickup_slot_id: value.pickup_slot_id === "" ? null : Number(value.pickup_slot_id),
        delivery_slot_id: value.delivery_slot_id === "" ? null : Number(value.delivery_slot_id),
        valid,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, valid]);

  const set = (k) => (e) => setValue((v) => ({ ...v, [k]: e.target.value }));

  if (loadError) return <p role="alert" style={errStyle}>{loadError}</p>;
  if (slots === null) return <p aria-busy="true">Loading time slots…</p>;
  if (slots.length === 0)
    return <p>No time slots are available right now. Please try again later.</p>;

  const slotSelect = (id, key) => (
    <select id={id} value={value[key]} onChange={set(key)} style={inputStyle}>
      <option value="">Select a slot</option>
      {slots.map((s) => (
        <option key={s.id} value={s.id}>
          {s.label} ({s.start_time}–{s.end_time})
        </option>
      ))}
    </select>
  );

  return (
    <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
      <div style={field}>
        <label htmlFor="pickup-date">Pickup date</label>
        <input id="pickup-date" type="date" min={today} value={value.pickup_date}
          onChange={set("pickup_date")} style={inputStyle} />
        {errors.pickup && <span role="alert" style={errStyle}>{errors.pickup}</span>}
      </div>
      <div style={field}>
        <label htmlFor="pickup-slot">Pickup slot</label>
        {slotSelect("pickup-slot", "pickup_slot_id")}
      </div>
      <div style={field}>
        <label htmlFor="delivery-date">Delivery date</label>
        <input id="delivery-date" type="date" min={value.pickup_date || today}
          value={value.delivery_date} onChange={set("delivery_date")} style={inputStyle} />
        {errors.delivery && <span role="alert" style={errStyle}>{errors.delivery}</span>}
      </div>
      <div style={field}>
        <label htmlFor="delivery-slot">Delivery slot</label>
        {slotSelect("delivery-slot", "delivery_slot_id")}
      </div>
    </fieldset>
  );
}
