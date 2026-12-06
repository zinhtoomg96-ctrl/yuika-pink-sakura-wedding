const PETALS = [
  { left: "6%", delay: "0s", duration: "16s", size: 12 },
  { left: "18%", delay: "3s", duration: "19s", size: 9 },
  { left: "32%", delay: "1s", duration: "14s", size: 14 },
  { left: "48%", delay: "6s", duration: "18s", size: 10 },
  { left: "63%", delay: "2s", duration: "15s", size: 13 },
  { left: "76%", delay: "8s", duration: "20s", size: 8 },
  { left: "88%", delay: "4s", duration: "17s", size: 11 },
];

export function Petals() {
  return (
    <div aria-hidden>
      {PETALS.map((petal) => (
        <span
          key={petal.left}
          className="petal"
          style={{
            left: petal.left,
            width: petal.size,
            height: petal.size + 4,
            animationDelay: petal.delay,
            animationDuration: petal.duration,
          }}
        />
      ))}
    </div>
  );
}
