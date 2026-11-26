
import { useMemo, useState } from "react";
import { useSaved } from "../context/SavedContext";

function formatDate(dateValue) {
  if (!dateValue) return "Not announced";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Not announced";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getDateKey(dateValue) {
  if (!dateValue) return null;

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return null;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Calendar() {
  const [view, setView] = useState("list");
  const { savedOpportunities, loading, error } = useSaved();

  return (
    <main className="calendar-page">
      <section className="calendar-header">
        <div>
          <p className="section-label">DEADLINE TRACKER</p>
          <h1>Opportunity Calendar</h1>
          <p>
            Track opening dates and application deadlines
            for your saved internships.
          </p>
        </div>

        <div className="calendar-toggle">
          <button
            className={view === "list" ? "active" : ""}
            onClick={() => setView("list")}
          >
            ☰ List
          </button>

          <button
            className={view === "calendar" ? "active" : ""}
            onClick={() => setView("calendar")}
          >
            ▦ Calendar
          </button>
        </div>
      </section>

      {loading ? (
        <p>Loading your saved opportunities...</p>
      ) : error ? (
        <p className="calendar-error">{error}</p>
      ) : savedOpportunities.length === 0 ? (
        <div className="calendar-empty">
          <h2>No saved opportunities yet</h2>
          <p>
            Save internships from Explore or Home to see
            their important dates here.
          </p>
        </div>
      ) : view === "list" ? (
        <ListView opportunities={savedOpportunities} />
      ) : (
        <CalendarView opportunities={savedOpportunities} />
      )}
    </main>
  );
}

/* =========================
   LIST VIEW
========================= */

function ListView({ opportunities }) {
  const events = useMemo(() => {
    const result = [];

    opportunities.forEach((opportunity) => {
      [
        {
          field: "openingDate",
          label: "Internship opening",
          type: "opening",
        },
        {
          field: "applicationStart",
          label: "Applications open",
          type: "application",
        },
        {
          field: "deadline",
          label: "Application deadline",
          type: "deadline",
        },
      ].forEach((dateType) => {
        if (opportunity[dateType.field]) {
          result.push({
            ...dateType,
            opportunity,
            date: opportunity[dateType.field],
          });
        }
      });
    });

    return result.sort(
      (a, b) => new Date(a.date) - new Date(b.date)
    );
  }, [opportunities]);

  if (events.length === 0) {
    return (
      <div className="calendar-empty">
        <h2>No dates announced</h2>
        <p>
          Your saved opportunities do not have published
          opening dates or deadlines yet.
        </p>
      </div>
    );
  }

  return (
    <section className="calendar-list">
      {events.map((event, index) => (
        <div className="deadline-card" key={`${event.opportunity._id || event.opportunity.id}-${event.type}-${index}`}>
          <div className={`deadline-date ${event.type}`}>
            <span className="deadline-day">
              {new Date(event.date).getDate()}
            </span>
            <span className="deadline-month">
              {new Date(event.date).toLocaleString("default", {
                month: "short",
              })}
            </span>
          </div>

          <div className="deadline-info">
            <p className="company-name">
              {event.opportunity.company}
            </p>
            <h2>{event.opportunity.title}</h2>
            <p>{event.label}</p>
          </div>

          <div className="deadline-action">
            <span>{formatDate(event.date)}</span>
          </div>
        </div>
      ))}
    </section>
  );
}

/* =========================
   CALENDAR VIEW
========================= */

function CalendarView({ opportunities }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleString("default", {
    month: "long",
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const eventsByDate = useMemo(() => {
    const grouped = {};

    opportunities.forEach((opportunity) => {
      [
        { field: "openingDate", type: "opening", label: "Internship opening" },
        { field: "applicationStart", type: "application", label: "Applications open" },
        { field: "deadline", type: "deadline", label: "Application deadline" },
      ].forEach(({ field, type, label }) => {
        const dateKey = getDateKey(opportunity[field]);

        if (!dateKey) return;

        if (!grouped[dateKey]) {
          grouped[dateKey] = [];
        }

        grouped[dateKey].push({
          opportunity,
          type,
          label,
        });
      });
    });

    return grouped;
  }, [opportunities]);

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const selectedEvents = selectedDate
    ? eventsByDate[selectedDate] || []
    : [];

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDate(null);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDate(null);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(getDateKey(new Date()));
  };

  return (
    <section className="calendar-grid-container">
      <div className="calendar-toolbar">
        <button onClick={previousMonth}>←</button>

        <h2>{monthName} {year}</h2>

        <button onClick={nextMonth}>→</button>

        <button className="today-button" onClick={goToToday}>
          Today
        </button>
      </div>

      <div className="calendar-legend">
        <span>
          <i className="legend-dot opening"></i>
          Opening
        </span>

        <span>
          <i className="legend-dot application"></i>
          Applications Open
        </span>

        <span>
          <i className="legend-dot deadline"></i>
          Deadline
        </span>
      </div>

      <div className="calendar-grid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
          (day) => (
            <div className="calendar-weekday" key={day}>
              {day}
            </div>
          )
        )}

        {calendarDays.map((day, index) => {
          if (!day) {
            return (
              <div
                className="calendar-day empty"
                key={`empty-${index}`}
              />
            );
          }

          const dateKey = [
            year,
            String(month + 1).padStart(2, "0"),
            String(day).padStart(2, "0"),
          ].join("-");

          const events = eventsByDate[dateKey] || [];

          const todayKey = getDateKey(new Date());
          const isToday = dateKey === todayKey;
          const isSelected = selectedDate === dateKey;

          return (
            <button
              type="button"
              className={`calendar-day ${isToday ? "today" : ""} ${isSelected ? "selected" : ""}`}
              key={day}
              onClick={() => setSelectedDate(
                isSelected ? null : dateKey
              )}
            >
              <span className="day-number">{day}</span>

              <div className="calendar-events">
                {events.map((event, eventIndex) => (
                  <div
                    className={`calendar-event ${event.type}-event`}
                    key={`${event.opportunity._id || event.opportunity.id}-${event.type}-${eventIndex}`}
                    title={`${event.opportunity.company}: ${event.label}`}
                  >
                    <span className="event-dot"></span>
                    <span className="event-company">
                      {event.opportunity.company}
                    </span>
                  </div>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <section className="selected-date-events">
          <h3>
            Events on {formatDate(selectedDate)}
          </h3>

          {selectedEvents.length === 0 ? (
            <p>No saved internship events on this date.</p>
          ) : (
            selectedEvents.map((event, index) => (
              <div
                className="selected-event-card"
                key={`${event.opportunity._id || event.opportunity.id}-${event.type}-${index}`}
              >
                <span className={`event-type-label ${event.type}`}>
                  {event.label}
                </span>

                <h4>{event.opportunity.title}</h4>
                <p>{event.opportunity.company}</p>
              </div>
            ))
          )}
        </section>
      )}
    </section>
  );
}

export default Calendar;
