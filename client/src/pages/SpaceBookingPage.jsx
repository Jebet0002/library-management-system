import { useState } from "react";

const SPACES = [
  { id: "1", label: "Room A (4 seats)" },
  { id: "2", label: "Room B (6 seats)" },
  { id: "3", label: "Quiet Study Pod 1 (1 seat)" },
];

export default function SpaceBookingPage() {
  const [form, setForm] = useState({
    spaceId: "",
    date: "",
    startTime: "",
    endTime: "",
  });
  const [submittedBooking, setSubmittedBooking] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmittedBooking(form);
  };

  return (
    <section>
      <h1>Book a Study Space</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Study Space
          <select name="spaceId" value={form.spaceId} onChange={handleChange} required>
            <option value="">Select a study space</option>
            {SPACES.map((space) => (
              <option key={space.id} value={space.id}>
                {space.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Date
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Start Time
          <input
            type="time"
            name="startTime"
            value={form.startTime}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          End Time
          <input
            type="time"
            name="endTime"
            value={form.endTime}
            onChange={handleChange}
            required
          />
        </label>

        <button type="submit">Request Booking</button>
      </form>

      {submittedBooking && (
        <p>
          Booking request captured for space #{submittedBooking.spaceId} on{" "}
          {submittedBooking.date} ({submittedBooking.startTime} - {submittedBooking.endTime}).
        </p>
      )}
    </section>
  );
}