/** Uppercase tracked section eyebrow label. */
export default function Eyebrow({ children, muted = true, className = "" }) {
  return (
    <div
      className={`text-[10px] font-bold tracking-[0.13em] uppercase ${
        muted ? "text-[#929ca8]" : "text-[#5d74a8]"
      } ${className}`}
    >
      {children}
    </div>
  );
}

