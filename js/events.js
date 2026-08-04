function getEventsForDay(dateString) {
  return state.entries
    .filter(entry => entry.date === dateString)
    .sort((a, b) =>
      (a.createdAt || "").localeCompare(b.createdAt || "")
    );
}

function getEventsForMonth(year, month) {
  return state.entries.filter(entry => {
    const date = new Date(entry.date + "T12:00:00");

    return (
      date.getFullYear() === year &&
      date.getMonth() === month
    );
  });
}

function createEvent(eventData) {
  const event = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    notes: "",
    ...eventData
  };

  state.entries.push(event);
  save();

  return event;
}

function updateEvent(eventId, changes) {
  const event = state.entries.find(entry => entry.id === eventId);

  if (!event) return null;

  Object.assign(event, changes);
  save();

  return event;
}

function deleteEvent(eventId) {
  state.entries = state.entries.filter(
    entry => entry.id !== eventId
  );

  save();
}