// A money plant that grows one leaf for every 10% saved. A lotus opens at 100%.
export default function Plant({ percent }: { percent: number }) {
  const leaves = Math.floor(percent / 10);
  return (
    <svg className="plant" viewBox="0 0 100 130" role="img" aria-label={percent >= 100 ? "Lotus: goal complete" : `Money plant with ${leaves} of 10 leaves`}>
      <path d="M50 108V18" stroke="#0a3323" strokeWidth="3" fill="none" />
      {Array.from({ length: leaves }, (_, i) => (
        <path key={i} d="M0 0C6 -16 26 -18 32 -6C24 6 8 8 0 0Z" fill={i % 2 ? "#839958" : "#1d7150"} transform={`translate(50 ${102 - i * 8.5}) scale(${i % 2 ? -1 : 1} 1) rotate(-12)`} />
      ))}
      {percent >= 100 && (
        <g fill="#d3968c" stroke="#f7f4d5">
          {[-60, 60, -30, 30, 0].map((angle) => (
            <path key={angle} d="M50 24C41 16 43 6 50 0C57 6 59 16 50 24Z" transform={`rotate(${angle} 50 24)`} />
          ))}
        </g>
      )}
      <path d="M30 108H70L64 128H36Z" fill="#105666" />
    </svg>
  );
}
