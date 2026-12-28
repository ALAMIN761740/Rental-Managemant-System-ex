import { useEffect, useRef, useState } from "react";

// Fades its content in when it scrolls into view, and out when it leaves.
// The outer div is watched and never moves; only the inner div is animated.
const Reveal = ({ children, delay = 0, className = "" }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: "-20px 0px",
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      <div className={`reveal h-full ${visible ? "is-visible" : ""}`} style={{ transitionDelay: `${delay}ms` }}>
        {children}
      </div>
    </div>
  );
};

export default Reveal;
