const QUOTES = [
  'Make the work visible.',
  "Protect your team's focus.",
  'Decide, then communicate the decision.',
  'Clear blockers before anything else.',
  'Trust, then verify.',
  'Ask what would make their week easier.',
  'Speed comes from clarity.',
  'Say the hard thing early.',
  'Celebrate the small wins out loud.',
  'Finish fewer things, well.',
  'Your calendar is your real roadmap.',
  'Hire for the next role, not this one.',
];

// Same quote all day, a different one each day.
export function quoteForDay(date) {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.round((date - startOfYear) / 86_400_000);
  return QUOTES[dayOfYear % QUOTES.length];
}
