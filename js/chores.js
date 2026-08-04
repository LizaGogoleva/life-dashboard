function choresWidgetHtml() {
  const openChores = state.chores
    .filter(chore => !chore.done)
    .sort((a, b) => (a.due || "9999-12-31").localeCompare(b.due || "9999-12-31"));

  const completedChores = state.chores
    .filter(chore => chore.done)
    .slice(-3)
    .reverse();

  const visibleChores = [
    ...openChores.slice(0, 5),
    ...completedChores
  ];

  return `
    <section class="card chores-widget">
      <div class="widget-header">
        <div>
          <div class="small">Home</div>
          <h2>Chores</h2>
        </div>

        <span class="badge">
          ${openChores.length} open
        </span>
      </div>

      <div class="quick-chore-form">
        <input
          id="quickChoreInput"
          placeholder="Add a chore..."
          onkeydown="handleQuickChoreKey(event)"
        >

        <button onclick="addQuickChore()">
          Add
        </button>
      </div>

      <div class="chores-list">
        ${
          visibleChores.length
            ? visibleChores.map(choreWidgetItemHtml).join("")
            : `<div class="empty-day">No chores yet.</div>`
        }
      </div>
    </section>
  `;
}
function choreWidgetItemHtml(chore) {
  const overdue =
    chore.due &&
    !chore.done &&
    chore.due < iso();

  return `
    <label class="chore-widget-item ${chore.done ? "completed" : ""}">
      <input
        type="checkbox"
        ${chore.done ? "checked" : ""}
        onchange="toggleWidgetChore('${chore.id}')"
      >

      <span class="chore-widget-text">
        <span class="chore-widget-title">
          ${esc(chore.task)}
        </span>

        ${
          chore.due
            ? `
              <span class="chore-widget-date ${overdue ? "overdue-text" : ""}">
                ${formatChoreDate(chore.due)}
              </span>
            `
            : ""
        }
      </span>

      <button
        class="chore-remove-button"
        type="button"
        onclick="event.preventDefault(); deleteWidgetChore('${chore.id}')"
        title="Delete chore"
      >
        ✕
      </button>
    </label>
  `;
}
function formatChoreDate(dateString) {
  return new Date(dateString + "T12:00:00")
    .toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short"
    });
}
function toggleWidgetChore(choreId) {
  const chore = state.chores.find(item => item.id === choreId);

  if (!chore) return;

  chore.done = !chore.done;
  chore.completedAt = chore.done
    ? new Date().toISOString()
    : "";

  save();
  renderHome();
}
function deleteWidgetChore(choreId) {
  const confirmed = confirm("Delete this chore?");

  if (!confirmed) return;

  state.chores = state.chores.filter(
    chore => chore.id !== choreId
  );

  save();
  renderHome();
}
function addQuickChore() {
  const input = document.getElementById("quickChoreInput");
  const task = input.value.trim();

  if (!task) return;

  state.chores.push({
    id: crypto.randomUUID(),
    task,
    area: "Home",
    due: "",
    repeat: 0,
    notes: "",
    done: false,
    createdAt: new Date().toISOString(),
    completedAt: ""
  });

  save();
  renderHome();
}
function handleQuickChoreKey(event) {
  if (event.key === "Enter") {
    addQuickChore();
  }
}
