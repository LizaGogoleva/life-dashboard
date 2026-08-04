function calendarHtml() {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const monthName = firstDay.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric"
  });

  // Convert Sunday-first JavaScript days into Monday-first calendar days.
  const startingOffset = (firstDay.getDay() + 6) % 7;

  let daysHtml = "";

  for (let i = 0; i < startingOffset; i++) {
    daysHtml += `<div class="calendar-day empty"></div>`;
  }

  for (let day = 1; day <= lastDay.getDate(); day++) {
    const date = new Date(year, month, day);
    const dateString =
      year +
      "-" +
      String(month + 1).padStart(2, "0") +
      "-" +
      String(day).padStart(2, "0");

    const icons = calendarIconsForDate(dateString);
    const isToday = dateString === iso();

    daysHtml += `
      <div
  class="calendar-day ${isToday ? "today" : ""}"
  onclick="openDay('${dateString}')"
  title="Open this day"
>
        <div class="calendar-date">${day}</div>
        <div class="calendar-icons">
          ${icons.join("")}
        </div>
      </div>
    `;
  }

return `
    <section class="card">
      <div class="calendar-header">
        <button class="alt" onclick="changeCalendarMonth(-1)">←</button>

        <h2 class="calendar-title">${monthName}</h2>

        <div class="calendar-nav">
          <button class="alt" onclick="goToCurrentMonth()">Today</button>
          <button class="alt" onclick="changeCalendarMonth(1)">→</button>
        </div>
      </div>

      <div class="calendar-weekdays">
        <div class="calendar-weekday">Mon</div>
        <div class="calendar-weekday">Tue</div>
        <div class="calendar-weekday">Wed</div>
        <div class="calendar-weekday">Thu</div>
        <div class="calendar-weekday">Fri</div>
        <div class="calendar-weekday">Sat</div>
        <div class="calendar-weekday">Sun</div>
      </div>

      <div class="calendar-grid">
        ${daysHtml}
      </div>
    </section>
  `;
}
function calendarIconsForDate(dateString) {
  const icons = [];

  const dailyEntries = state.entries.filter(
    entry => entry.date === dateString
  );

  dailyEntries.forEach(entry => {
    if (entry.type === "fitness") {
      const activity = (entry.activity || "").toLowerCase();

      if (activity === "run") {
        icons.push(calendarIcon("🏃", "Running"));
      } else if (activity === "gym") {
        icons.push(calendarIcon("🏋️", "Strength training"));
      } else if (activity === "walk") {
        icons.push(calendarIcon("🚶", "Walking"));
      } else if (activity === "hike") {
        icons.push(calendarIcon("🥾", "Hiking"));
      } else if (activity === "cycling") {
        icons.push(calendarIcon("🚴", "Cycling"));
      } else {
        icons.push(calendarIcon("💪", entry.activity || "Workout"));
      }
    }

    if (entry.type === "reading") {
      icons.push(calendarIcon("📚", "Reading"));
    }

    if (entry.type === "italian") {
      icons.push(calendarIcon("🇮🇹", "Italian"));
    }
  });

  const completedChores = state.chores.filter(chore => {
    if (!chore.done || !chore.completedAt) return false;

    return chore.completedAt.slice(0, 10) === dateString;
  });

  completedChores.forEach(() => {
    icons.push(calendarIcon("🔧", "Completed chore"));
  });

  return icons;
}
function calendarIcon(icon, title) {
  return `
    <span class="calendar-icon" title="${esc(title)}">
      ${icon}
    </span>
  `;
}
function changeCalendarMonth(amount) {
  calendarDate = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth() + amount,
    1
  );

renderHome();
}
function goToCurrentMonth() {
  calendarDate = new Date();
  renderHome();
}
function openDay(dateString) {
  const dailyEntries = state.entries
    .filter(entry => entry.date === dateString)
    .sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""));

  const completedChores = state.chores.filter(chore => {
    return (
      chore.done &&
      chore.completedAt &&
      chore.completedAt.slice(0, 10) === dateString
    );
  });

  const dateTitle = new Date(dateString + "T12:00:00")
    .toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

  const items = [
    ...dailyEntries.map(dayEntryHtml),
    ...completedChores.map(chore => `
      <div class="day-detail-item">
        <div class="day-detail-icon">🔧</div>

        <div>
          <strong>${esc(chore.task)}</strong>
          <div class="meta">Completed chore · ${esc(chore.area || "Other")}</div>
        </div>
      </div>
    `)
  ];

  document.getElementById("dayModal").innerHTML = `
    <div class="day-modal-backdrop" onclick="closeDay(event)">
      <div class="day-modal" onclick="event.stopPropagation()">
        <div class="day-modal-header">
          <div>
            <div class="small">Daily timeline</div>
            <h2>${dateTitle}</h2>
          </div>

          <button class="alt" onclick="closeDay()">✕</button>
        </div>

        <div class="day-detail-list">
          ${
            items.length
              ? items.join("")
              : `<div class="empty-day">
                   Nothing has been recorded for this day yet.
                 </div>`
          }
        </div>

        <div class="actions day-modal-actions">
  <button onclick="addFromCalendar('${dateString}', 'fitness')">
    Add workout
  </button>
</div>
      </div>
    </div>
  `;
}
function closeDay(event) {
  if (event && event.target !== event.currentTarget) return;
  document.getElementById("dayModal").innerHTML = "";
}
function addFromCalendar(dateString, type) {
  closeDay();
  openNewEntryEditor(dateString, type);
}
