export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').toLowerCase());

export const isValidStatus = (s) =>
  ['Active', 'Expired', 'Cancelled'].includes(String(s));

export const toDateOnly = (value) => {
  // Accepts 'YYYY-MM-DD' or ISO; returns 'YYYY-MM-DD' or null
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};
