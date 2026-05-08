"use client";

import { useEffect, useState } from "react";
import { advanceTime, setTime } from "@/lib/timeEngine";
import type { AlmanacDate } from "@/types/almanac";

type Props = {
  date: AlmanacDate;
  onSetDate: (next: AlmanacDate) => void;
};

export function TimeControls({ date, onSetDate }: Props) {
  const [hourInput, setHourInput] = useState(String(date.hour));
  const [minuteInput, setMinuteInput] = useState(String(date.minute));
  const [error, setError] = useState("");

  useEffect(() => {
    setHourInput(String(date.hour));
    setMinuteInput(String(date.minute));
  }, [date.hour, date.minute]);

  function applySetTime() {
    const hour = Number(hourInput);
    const minute = Number(minuteInput);
    if (!Number.isInteger(hour) || hour < 0 || hour > 23 || !Number.isInteger(minute) || minute < 0 || minute > 59) {
      setError("Use hour 0–23 and minute 0–59.");
      return;
    }
    setError("");
    onSetDate(setTime(date, hour, minute));
  }

  function addMinutes(minutes: number) {
    onSetDate(advanceTime(date, minutes));
  }

  return (
    <section className="panel">
      <h2>Time Controls</h2>
      <div className="controls">
        <button onClick={() => addMinutes(15)}>+15 minutes</button>
        <button onClick={() => addMinutes(30)}>+30 minutes</button>
        <button onClick={() => addMinutes(60)}>+1 hour</button>
        <button onClick={() => addMinutes(180)}>+3 hours</button>
      </div>
      <div className="date-controls-grid" style={{ marginTop: "0.7rem" }}>
        <label>
          Hour
          <input type="number" min={0} max={23} value={hourInput} onChange={(e) => setHourInput(e.target.value)} />
        </label>
        <label>
          Minute
          <input type="number" min={0} max={59} value={minuteInput} onChange={(e) => setMinuteInput(e.target.value)} />
        </label>
        <button onClick={applySetTime}>Set Time manually</button>
      </div>
      {error ? <p className="form-error">{error}</p> : null}
    </section>
  );
}
