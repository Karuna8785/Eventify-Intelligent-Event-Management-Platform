export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function validateEventForm(values) {
  const errors = {};
  if (!values.title || values.title.trim().length < 4) {
    errors.title = 'Event title must be at least 4 characters';
  }
  if (!values.description || values.description.trim().length < 15) {
    errors.description = 'Description must be at least 15 characters';
  }
  if (!values.venue || !values.venue.trim()) {
    errors.venue = 'Venue name is required';
  }
  if (!values.location || !values.location.trim()) {
    errors.location = 'City / Location is required';
  }
  if (!values.startDate) {
    errors.startDate = 'Start date and time are required';
  }
  if (!Array.isArray(values.ticketTiers) || values.ticketTiers.length === 0) {
    errors.ticketTiers = 'At least one ticket category is required';
  }
  return errors;
}
