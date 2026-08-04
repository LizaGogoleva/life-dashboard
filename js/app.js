const KEY = "lifeDashboardV1";
const content = document.getElementById("content");

let state = load();
let view = "dashboard";
let calendarDate = new Date();
function fresh(){return{entries:[],chores:[],goals:{fitness:3,reading:5,italian:5}}}
function load(){try{return{...fresh(),...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){return fresh()}}
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function iso(d=new Date()){return d.toISOString().slice(0,10)}
function esc(s){return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function weekStart(){let d=new Date(),n=(d.getDay()+6)%7;d.setDate(d.getDate()-n);d.setHours(0,0,0,0);return d}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{view=b.dataset.view;document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));render()});
function es(t){return state.entries.filter(e=>e.type===t)}
function dates(t){return[...new Set(es(t).map(e=>e.date))].sort()}
function streak(t){let s=new Set(dates(t)),d=new Date(),n=0;if(!s.has(iso(d)))d.setDate(d.getDate()-1);while(s.has(iso(d))){n++;d.setDate(d.getDate()-1)}return n}
function longest(t){let a=dates(t),best=0,cur=0,p=null;for(const x of a){let d=new Date(x+"T12:00:00");cur=p&&Math.round((d-p)/86400000)===1?cur+1:1;best=Math.max(best,cur);p=d}return best}
function week(t){return new Set(es(t).filter(e=>new Date(e.date+"T12:00:00")>=weekStart()).map(e=>e.date)).size}
function total(t){let a=es(t);return t==="fitness"?a.reduce((s,e)=>s+(+e.duration||0),0)+" min":t==="reading"?a.reduce((s,e)=>s+(+e.pages||0),0)+" pages":a.reduce((s,e)=>s+(+e.minutes||0),0)+" min"}
function stat(l,v){return`<div class="card stat"><span class="small">${l}</span><b>${v}</b></div>`}
function render() {
  renderHome();
}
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

function renderHome() {
  const currentMonth = calendarDate.getMonth();
  const currentYear = calendarDate.getFullYear();

  const monthEntries = state.entries.filter(entry => {
    const date = new Date(entry.date + "T12:00:00");

    return (
      date.getMonth() === currentMonth &&
      date.getFullYear() === currentYear
    );
  });

  const monthlyRuns = monthEntries.filter(entry =>
    entry.type === "fitness" &&
    (entry.activity || "").toLowerCase() === "run"
  );

  const monthlyRunDistance = monthlyRuns.reduce(
    (total, entry) => total + (+entry.distance || 0),
    0
  );

  const monthlyGymSessions = monthEntries.filter(entry =>
    entry.type === "fitness" &&
    (entry.activity || "").toLowerCase() === "gym"
  ).length;

  const monthlyActiveDays = new Set(
    monthEntries.map(entry => entry.date)
  ).size;

  const openChores = state.chores.filter(
    chore => !chore.done
  ).length;

content.innerHTML = `
  <section class="grid stats home-stats">
    ${stat("Run this month", monthlyRunDistance.toFixed(1) + " km")}
    ${stat("Gym sessions", monthlyGymSessions)}
    ${stat("Active days", monthlyActiveDays)}
  </section>

  <div style="height: 18px"></div>

  <section class="home-layout">
    <div>
      ${calendarHtml()}
    </div>

    <div>
      ${choresWidgetHtml()}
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

function dayEntryHtml(entry) {
  let icon = "📝";
  let title = "";
  let details = "";

  if (entry.type === "fitness") {
    const activity = entry.activity || "Workout";

    icon =
      activity === "Run" ? "🏃" :
      activity === "Gym" ? "🏋️" :
      activity === "Walk" ? "🚶" :
      activity === "Hike" ? "🥾" :
      activity === "Cycling" ? "🚴" :
      "💪";

    title = activity;

    details = [
      entry.duration ? `${esc(entry.duration)} minutes` : "",
      entry.distance ? `${esc(entry.distance)} km` : ""
    ].filter(Boolean).join(" · ");
  }

  if (entry.type === "reading") {
    icon = "📚";
    title = entry.book || "Reading";

    details = [
      entry.pages ? `${esc(entry.pages)} pages` : "",
      entry.minutes ? `${esc(entry.minutes)} minutes` : ""
    ].filter(Boolean).join(" · ");
  }

  if (entry.type === "italian") {
    icon = "🇮🇹";
    title = entry.practice || "Italian";

    details = [
      entry.minutes ? `${esc(entry.minutes)} minutes` : "",
      entry.words ? `${esc(entry.words)} new words` : ""
    ].filter(Boolean).join(" · ");
  }

  return `
    <div class="day-detail-item">
      <div class="day-detail-icon">${icon}</div>

      <div class="day-detail-content">
        <strong>${esc(title)}</strong>

        ${details ? `<div class="meta">${details}</div>` : ""}

        ${entry.notes ? `<div class="note">${esc(entry.notes)}</div>` : ""}
      </div>

      <div class="day-entry-actions">
        <button
          class="alt small-action-button"
          onclick="editDayEntry('${entry.id}')"
        >
          Edit
        </button>

        <button
          class="danger small-action-button"
          onclick="deleteDayEntry('${entry.id}', '${entry.date}')"
        >
          Delete
        </button>
      </div>
    </div>
  `;
}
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

function deleteDayEntry(entryId, dateString) {
  const confirmed = confirm("Delete this entry?");

  if (!confirmed) return;

  state.entries = state.entries.filter(
    entry => entry.id !== entryId
  );

  save();
  openDay(dateString);
}

function closeDay(event) {
  if (event && event.target !== event.currentTarget) return;
  document.getElementById("dayModal").innerHTML = "";
}

function addFromCalendar(dateString, type) {
  closeDay();
  openNewEntryEditor(dateString, type);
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

function dashboard(){
let open=state.chores.filter(c=>!c.done).length;
content.innerHTML=`<section class="grid stats">${stat("Logged today",state.entries.filter(e=>e.date===iso()).length)}${stat("Open chores",open)}${stat("Best streak",Math.max(0,...["fitness","reading","italian"].map(longest))+" days")}${stat("Active days",new Set(state.entries.map(e=>e.date)).size)}</section><br>
<section class="grid two">
<div class="card"><h2>Quick daily log</h2><p class="small">Write naturally. Simple workout, reading, Italian and completed-chore phrases are recognized.</p><textarea id="quick" placeholder="Ran 6.7 km for 43 minutes. Read 20 pages. Studied Italian for 15 minutes. Oiled the toilet door knob."></textarea><div class="actions" style="margin-top:10px"><button onclick="quickAdd()">Add today's update</button></div></div>
<div class="card"><h2>This week</h2>${goal("fitness","Fitness")}${goal("reading","Reading")}${goal("italian","Italian")}</div>
<div class="card"><h2>Last 14 days</h2><div id="heat" class="heat"></div><p class="small">Darker squares mean more entries.</p></div>
<div class="card"><h2>Overview</h2>${overview("Fitness","fitness")}${overview("Reading","reading")}${overview("Italian","italian")}<div class="row"><b>Chores</b><div class="small">${open} open · ${state.chores.filter(c=>c.done).length} completed</div></div></div>
</section>`;drawHeat()}
function goal(t,l){let c=week(t),g=state.goals[t],p=Math.min(100,c/g*100);return`<div class="row"><b>${l}</b><div class="progress"><div style="width:${p}%"></div></div><div class="small">${c} of ${g} days <input style="width:58px;float:right" type="number" min="1" max="7" value="${g}" onchange="state.goals['${t}']=+this.value;save();render()"></div></div>`}
function overview(l,t){return`<div class="row"><b>${l}</b><div class="small">${total(t)} · current streak ${streak(t)} days · ${es(t).length} entries</div></div>`}
function drawHeat(){let counts={};state.entries.forEach(e=>counts[e.date]=(counts[e.date]||0)+1);for(let i=13;i>=0;i--){let d=new Date();d.setDate(d.getDate()-i);let n=counts[iso(d)]||0,x=document.createElement("div");x.className="day l"+Math.min(4,n);x.title=iso(d)+": "+n+" entries";heat.appendChild(x)}}
function tracker(t){
let names={fitness:"🏃 Fitness",reading:"📚 Reading",italian:"🇮🇹 Italian"},a=es(t).sort((x,y)=>(y.date+y.createdAt).localeCompare(x.date+x.createdAt));
content.innerHTML=`<section class="grid stats">${stat("This week",week(t)+" days")}${stat("Current streak",streak(t)+" days")}${stat("Longest streak",longest(t)+" days")}${stat("Total",total(t))}</section><br><section class="grid two"><div class="card"><h2>${names[t]}</h2>${form(t)}</div><div class="card"><h2>History</h2><div class="history">${a.length?a.map(entryHtml).join(""):'<div class="small">No entries yet.</div>'}</div></div></section>`}
function form(t){let d=`<div><label>Date</label><input id="date" type="date" value="${iso()}"></div>`;
if(t==="fitness")return`<div class="form">${d}<div><label>Activity</label><select id="activity"><option>Run</option><option>Gym</option><option>Walk</option><option>Hike</option><option>Cycling</option><option>Other</option></select></div><div><label>Minutes</label><input id="duration" type="number"></div><div><label>Distance, km</label><input id="distance" type="number" step=".1"></div><div class="full"><label>Notes</label><textarea id="notes"></textarea></div></div><div class="actions" style="margin-top:10px"><button onclick="addEntry('fitness')">Save entry</button></div>`;
if(t==="reading")return`<div class="form">${d}<div><label>Book</label><input id="book"></div><div><label>Pages</label><input id="pages" type="number"></div><div><label>Minutes</label><input id="minutes" type="number"></div><div class="full"><label>Notes</label><textarea id="notes"></textarea></div></div><div class="actions" style="margin-top:10px"><button onclick="addEntry('reading')">Save entry</button></div>`;
return`<div class="form">${d}<div><label>Practice</label><select id="practice"><option>Vocabulary</option><option>Grammar</option><option>Listening</option><option>Speaking</option><option>Reading</option><option>Mixed</option></select></div><div><label>Minutes</label><input id="minutes" type="number"></div><div><label>New words</label><input id="words" type="number"></div><div class="full"><label>Notes</label><textarea id="notes"></textarea></div></div><div class="actions" style="margin-top:10px"><button onclick="addEntry('italian')">Save entry</button></div>`}
function val(id){return document.getElementById(id)?.value?.trim()||""}
function addEntry(t){let e={id:crypto.randomUUID(),type:t,date:val("date")||iso(),notes:val("notes"),createdAt:new Date().toISOString()};if(t==="fitness")Object.assign(e,{activity:val("activity"),duration:val("duration"),distance:val("distance")});if(t==="reading")Object.assign(e,{book:val("book"),pages:val("pages"),minutes:val("minutes")});if(t==="italian")Object.assign(e,{practice:val("practice"),minutes:val("minutes"),words:val("words")});state.entries.push(e);save();render()}
function entryHtml(e){let title,meta=e.date;if(e.type==="fitness"){title=e.activity||"Workout";meta+=` · ${e.duration||0} min${e.distance?` · ${e.distance} km`:""}`}if(e.type==="reading"){title=e.book||"Reading";meta+=` · ${e.pages||0} pages${e.minutes?` · ${e.minutes} min`:""}`}if(e.type==="italian"){title=e.practice||"Italian";meta+=` · ${e.minutes||0} min${e.words?` · ${e.words} words`:""}`}return`<div class="entry"><div><b>${esc(title)}</b><div class="meta">${esc(meta)}</div>${e.notes?`<div class="note">${esc(e.notes)}</div>`:""}</div><button class="danger" onclick="state.entries=state.entries.filter(x=>x.id!=='${e.id}');save();render()">Delete</button></div>`}
function renderChores(){let a=[...state.chores].sort((x,y)=>(x.done-y.done)||((x.due||"9999").localeCompare(y.due||"9999")));content.innerHTML=`<section class="grid two"><div class="card"><h2>🔧 Add chore</h2><div class="form"><div class="full"><label>Task</label><input id="ctask" placeholder="Oil the toilet door knob"></div><div><label>Area</label><select id="carea"><option>Apartment</option><option>Garden</option><option>Motorcycle</option><option>Admin</option><option>Other</option></select></div><div><label>Due date</label><input id="cdue" type="date"></div><div><label>Repeat</label><select id="crepeat"><option value="">No repeat</option><option value="7">Weekly</option><option value="30">Monthly</option><option value="90">Every 3 months</option><option value="365">Yearly</option></select></div><div><label>Notes</label><input id="cnotes"></div></div><div class="actions" style="margin-top:10px"><button onclick="addChore()">Add chore</button></div></div><div class="card"><h2>Chores</h2><div class="history">${a.length?a.map(choreHtml).join(""):'<div class="small">No chores yet.</div>'}</div></div></section>`}
function addChore(){let task=val("ctask");if(!task)return alert("Please enter a task.");state.chores.push({id:crypto.randomUUID(),task,area:val("carea"),due:val("cdue"),repeat:+val("crepeat")||0,notes:val("cnotes"),done:false,createdAt:new Date().toISOString()});save();render()}
function choreHtml(c){let over=c.due&&!c.done&&c.due<iso();return`<div class="entry ${c.done?"done":""}"><div><b>${esc(c.task)}</b><div class="meta">${esc(c.area)} · <span class="badge ${over?"overdue":""}">${c.done?"Completed":over?"Overdue":c.due||"No due date"}</span>${c.repeat?` · repeats every ${c.repeat} days`:""}</div>${c.notes?`<div class="note">${esc(c.notes)}</div>`:""}</div><div class="actions"><button onclick="toggleChore('${c.id}')">${c.done?"Undo":"Done"}</button><button class="danger" onclick="state.chores=state.chores.filter(x=>x.id!=='${c.id}');save();render()">Delete</button></div></div>`}
function toggleChore(id){let c=state.chores.find(x=>x.id===id);if(!c)return;if(!c.done&&c.repeat){let d=new Date((c.due||iso())+"T12:00:00");d.setDate(d.getDate()+c.repeat);state.chores.push({...c,id:crypto.randomUUID(),due:iso(d),done:false,createdAt:new Date().toISOString()})}c.done=!c.done;save();render()}
function quickAdd(){let text=val("quick"),l=text.toLowerCase(),date=iso(),now=new Date().toISOString(),n=0;if(!text)return;let km=l.match(/(\d+(?:[.,]\d+)?)\s*km/),mins=l.match(/(\d+)\s*(?:min|minutes?)/),pages=l.match(/(\d+)\s*pages?/),words=l.match(/(\d+)\s*(?:italian\s*)?words?/);
if(/run|ran|jog/.test(l)){state.entries.push({id:crypto.randomUUID(),type:"fitness",date,activity:"Run",distance:km?km[1].replace(",","."):"",duration:mins?mins[1]:"",notes:text,createdAt:now});n++}else if(/gym|workout|strength/.test(l)){state.entries.push({id:crypto.randomUUID(),type:"fitness",date,activity:"Gym",duration:mins?mins[1]:"",distance:"",notes:text,createdAt:now});n++}
if(/read|book|pages?/.test(l)){state.entries.push({id:crypto.randomUUID(),type:"reading",date,book:"",pages:pages?pages[1]:"",minutes:"",notes:text,createdAt:now});n++}
if(/italian|vocabulary|grammar|duolingo/.test(l)){state.entries.push({id:crypto.randomUUID(),type:"italian",date,practice:"Mixed",minutes:mins?mins[1]:"",words:words?words[1]:"",notes:text,createdAt:now});n++}
if(/oil(ed)?|fix(ed)?|clean(ed)?|repair(ed)?|water(ed)?/.test(l)){state.chores.push({id:crypto.randomUUID(),task:text,area:"Apartment",due:date,repeat:0,notes:"Added from quick log",done:true,createdAt:now});n++}
save();render();alert(n?`Added ${n} item(s).`:"I could not recognize that yet; use the section forms for now.")}
function exportData(){let blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`life-dashboard-backup-${iso()}.json`;a.click();URL.revokeObjectURL(a.href)}
function importData(e){let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let x=JSON.parse(r.result);state={...fresh(),...x};save();render();alert("Backup imported.")}catch(err){alert("Invalid backup file.")}};r.readAsText(f);e.target.value=""}
render();