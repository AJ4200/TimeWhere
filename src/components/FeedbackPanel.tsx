"use client";

import { useState, type FormEvent } from "react";

const fieldNotes = [
  {
    quote:
      "I can tell at a glance whether I should schedule a call or send a note.",
    author: "Remote product lead",
    context: "London / Nairobi team",
  },
  {
    quote:
      "The time bridge is the first slider I have tried that actually explains the trade-off.",
    author: "Studio producer",
    context: "Los Angeles / Tokyo",
  },
  {
    quote:
      "It feels less like a utility and more like a window into the day somewhere else.",
    author: "Community organizer",
    context: "Johannesburg / New York",
  },
];

export default function FeedbackPanel() {
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");

  const submitFeedback = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!note.trim()) {
      setStatus("Write a short note before saving it.");
      return;
    }

    try {
      const previous = JSON.parse(
        window.localStorage.getItem("timewhere:field-notes") ?? "[]",
      ) as unknown;
      const notes = Array.isArray(previous) ? previous : [];
      notes.push({
        rating,
        note: note.trim(),
        savedAt: new Date().toISOString(),
      });
      window.localStorage.setItem(
        "timewhere:field-notes",
        JSON.stringify(notes.slice(-20)),
      );
      setNote("");
      setRating(0);
      setStatus("Field note saved on this device. Thank you.");
    } catch (error) {
      console.error("TimeWhere could not save a field note.", error);
      setStatus("Your browser could not save that note.");
    }
  };

  return (
    <section className="feedback-section" id="field-notes">
      <div className="feedback-heading">
        <div>
          <p className="section-kicker">Signals from between places</p>
          <h2>Time tools should feel human.</h2>
        </div>
        <p>
          Early concept notes, simulated for the prototype—not presented as
          real testimonials.
        </p>
      </div>

      <div className="field-note-grid">
        {fieldNotes.map((fieldNote, index) => (
          <figure key={fieldNote.author}>
            <span className="field-note-number">
              {String(index + 1).padStart(2, "0")}
            </span>
            <blockquote>“{fieldNote.quote}”</blockquote>
            <figcaption>
              <strong>{fieldNote.author}</strong>
              <span>{fieldNote.context}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      <form className="feedback-form" onSubmit={submitFeedback}>
        <div className="feedback-prompt">
          <span>Your turn</span>
          <h3>Leave a field note.</h3>
          <p>
            Try the prototype, then tell the future version what felt useful,
            confusing, or missing. It stays on this device.
          </p>
        </div>
        <div className="feedback-fields">
          <fieldset>
            <legend>How did TimeWhere feel?</legend>
            <div className="rating-control">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  type="button"
                  key={value}
                  aria-label={`${value} out of 5`}
                  aria-pressed={rating === value}
                  onClick={() => setRating(value)}
                >
                  <span aria-hidden="true">{value <= rating ? "●" : "○"}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <label>
            Your note
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="The world board helped me..."
              rows={3}
              maxLength={500}
            />
          </label>
          <div className="feedback-submit">
            <span role="status">{status}</span>
            <button type="submit">Save field note ↗</button>
          </div>
        </div>
      </form>
    </section>
  );
}
