import { useState } from "react";

function FlippableStatCard({ front, back }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div style={styles.wrapper} onClick={() => setFlipped(!flipped)}>
      <div
        style={{
          ...styles.inner,
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        <div style={styles.front}>{front}</div>
        <div style={styles.back}>{back}</div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    flex: 1,
    perspective: "1000px",
    cursor: "pointer",
  },
  inner: {
    position: "relative",
    height: "150px",
    transition: "transform 0.6s",
    transformStyle: "preserve-3d",
  },
  front: {
    position: "absolute",
    inset: 0,
    backfaceVisibility: "hidden",
  },
  back: {
    position: "absolute",
    inset: 0,
    background: "#f8fafc",
    borderRadius: "14px",
    border: "1px solid #e5e7eb",
    transform: "rotateY(180deg)",
    backfaceVisibility: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};

export default FlippableStatCard;
