function editDayEntry(entryId) {
  const entry = state.entries.find(entry => entry.id === entryId);

  if (!entry) return;

  document.getElementById("editorModal").innerHTML = `
    <div class="day-modal-backdrop" onclick="closeEditor(event)">
      <div class="day-modal" onclick="event.stopPropagation()">
        <div class="day-modal-header">
          <div>
            <div class="small">Edit entry</div>
            <h2>${esc(entry.type || "Entry")}</h2>
          </div>

          <button class="alt" onclick="closeEditor()">✕</button>
        </div>

        <div class="day-detail-list">
          <div class="card">
            <div class="form">
              <div>
                <label>Date</label>
                <input id="editDate" type="date" value="${esc(entry.date || iso())}">
              </div>
              <div class="full">
                <label>Notes</label>
                <textarea id="editNotes">${esc(entry.notes || "")}</textarea>
              </div>
            </div>
          </div>
        </div>

        <div class="actions day-modal-actions">
          <button onclick="saveEditedEntry('${entry.id}')">Save</button>
          <button class="alt" onclick="closeEditor()">Cancel</button>
        </div>
      </div>
    </div>
  `;
}
function saveEditedEntry(entryId) {
  const entry = state.entries.find(entry => entry.id === entryId);

  if (!entry) return;

  entry.date = val("editDate") || entry.date || iso();
  entry.notes = val("editNotes");

  save();
  closeEditor();
  openDay(entry.date);
}
function closeEditor(event) {
  if (event && event.target !== event.currentTarget) return;
  document.getElementById("editorModal").innerHTML = "";
}
function openNewEntryEditor(dateString, type) {
  let title = "Add event";
  let fields = "";

  if (type === "fitness") {
    title = "Add workout";

    fields = `
      <div>
        <label>Activity</label>
        <select id="newActivity">
          <option>Run</option>
          <option>Gym</option>
          <option>Walk</option>
          <option>Hike</option>
          <option>Cycling</option>
          <option>Other</option>
        </select>
      </div>

      <div>
        <label>Duration, minutes</label>
        <input id="newDuration" type="number" min="0">
      </div>

      <div>
        <label>Distance, km</label>
        <input id="newDistance" type="number" min="0" step="0.1">
      </div>
    `;
  }

  if (type === "reading") {
    title = "Add reading";

    fields = `
      <div class="full">
        <label>Book</label>
        <input id="newBook">
      </div>

      <div>
        <label>Pages</label>
        <input id="newPages" type="number" min="0">
      </div>

      <div>
        <label>Minutes</label>
        <input id="newMinutes" type="number" min="0">
      </div>
    `;
  }

  if (type === "italian") {
    title = "Add Italian";

    fields = `
      <div>
        <label>Practice type</label>
        <select id="newPractice">
          <option>Vocabulary</option>
          <option>Grammar</option>
          <option>Listening</option>
          <option>Speaking</option>
          <option>Reading</option>
          <option>Mixed</option>
        </select>
      </div>

      <div>
        <label>Minutes</label>
        <input id="newMinutes" type="number" min="0">
      </div>

      <div>
        <label>New words</label>
        <input id="newWords" type="number" min="0">
      </div>
    `;
  }

  document.getElementById("editorModal").innerHTML = `
    <div class="editor-backdrop" onclick="closeEditor(event)">
      <div class="editor-panel" onclick="event.stopPropagation()">
        <div class="editor-header">
          <div>
            <div class="small">${dateString}</div>
            <h2>${title}</h2>
          </div>

          <button class="alt" onclick="closeEditor()">✕</button>
        </div>

        <div class="form">
          ${fields}

          <div class="full">
            <label>Notes</label>
            <textarea id="newNotes"></textarea>
          </div>
        </div>

        <div class="editor-actions">
          <button class="alt" onclick="closeEditor()">Cancel</button>

          <button onclick="saveNewEntry('${dateString}', '${type}')">
            Save
          </button>
        </div>
      </div>
    </div>
  `;
}
function saveNewEntry(dateString, type) {
  const entry = {
    id: crypto.randomUUID(),
    type,
    date: dateString,
    notes: document.getElementById("newNotes").value.trim(),
    createdAt: new Date().toISOString()
  };

  if (type === "fitness") {
    entry.activity = document.getElementById("newActivity").value;
    entry.duration = document.getElementById("newDuration").value;
    entry.distance = document.getElementById("newDistance").value;
  }

  if (type === "reading") {
    entry.book = document.getElementById("newBook").value.trim();
    entry.pages = document.getElementById("newPages").value;
    entry.minutes = document.getElementById("newMinutes").value;
  }

  if (type === "italian") {
    entry.practice = document.getElementById("newPractice").value;
    entry.minutes = document.getElementById("newMinutes").value;
    entry.words = document.getElementById("newWords").value;
  }

  state.entries.push(entry);

  save();
  closeEditor();
  renderHome();
  openDay(dateString);
}
