"use client";

import { useMemo, useState } from "react";
import type { AlmanacDate, Month } from "@/types/almanac";
import { isValidDate, setDateFromParts } from "@/lib/calendarEngine";

type Props = {
  date: AlmanacDate;
  months: Month[];
  onSetDate: (date: AlmanacDate) => void;
};

export function DateControls({ date, months, onSetDate }: Props) {
  const [year, setYear] = useState(String(date.year));
  const [monthIndex, setMonthIndex] = useState(String(date.monthIndex));
  const [day, setDay] = useState(String(date.day));
  const [message, setMessage] = useState("");

  const parsed = useMemo(() => {
    const parsedYear = Number.parseInt(year, 10);
    const parsedMonth = Number.parseInt(monthIndex, 10);
    const parsedDay = Number.parseInt(day, 10);
    return { parsedYear, parsedMonth, parsedDay };
  }, [year, monthIndex, day]);

  const onSubmit = () => {
    if (!Number.isFinite(parsed.parsedYear) || !Number.isFinite(parsed.parsedMonth) || !Number.isFinite(parsed.parsedDay)) {
      setMessage("Please enter numeric year, month, and day values.");
      return;
    }

    if (!isValidDate(parsed.parsedYear, parsed.parsedMonth, parsed.parsedDay)) {
      const selectedMonth = months[parsed.parsedMonth];
      const hint = selectedMonth ? `${selectedMonth.name} has ${selectedMonth.days} days.` : "Select a valid month.";
      setMessage(`Invalid date. ${hint}`);
      return;
    }

    setMessage("");
    onSetDate(setDateFromParts(parsed.parsedYear, parsed.parsedMonth, parsed.parsedDay, date));
  };

  return (
    <section className="panel date-controls-panel">
      <h2>Campaign Date Controls</h2>
      <div className="date-controls-grid">
        <label>
          Year
          <input type="number" value={year} onChange={(e) => setYear(e.target.value)} />
        </label>
        <label>
          Month
          <select value={monthIndex} onChange={(e) => setMonthIndex(e.target.value)}>
            {months.map((month) => (
              <option key={month.index} value={month.index}>
                {month.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Day
          <input type="number" value={day} onChange={(e) => setDay(e.target.value)} />
        </label>
        <button type="button" onClick={onSubmit}>Set Date</button>
      </div>
      {message ? <p className="validation-message">{message}</p> : null}
    </section>
  );
}
