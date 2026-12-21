// Simple reusable 5-star display (shows "No ratings yet" when count is 0)
const StarRating = ({ rating = 0, count = 0 }) => {
  if (!count || count < 1) {
    return <span className="text-xs text-slate-400">No ratings yet</span>;
  }

  const avg = Number(rating || 0);
  const filledStars = Math.round(avg);

  return (
    <div className="flex items-center gap-1.5 text-sm">
      <span className="text-amber-500 tracking-tight" aria-label={`${avg.toFixed(1)} out of 5 stars`}>
        {"★".repeat(Math.min(5, Math.max(0, filledStars)))}
        <span className="text-slate-300">
          {"★".repeat(Math.max(0, 5 - Math.min(5, Math.max(0, filledStars))))}
        </span>
      </span>
      <span className="font-semibold text-slate-800">{avg.toFixed(1)}</span>
      <span className="text-slate-500 text-xs">({count})</span>
    </div>
  );
};

export default StarRating;
