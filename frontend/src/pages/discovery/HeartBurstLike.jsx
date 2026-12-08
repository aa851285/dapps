
import { useState } from "react";
import { FaHeart, FaStar, FaSpinner } from "react-icons/fa";
import "./HeartBurstLike.css";

const particles = Array.from({ length: 18 }, (_, index) => {
  const angle = (index * Math.PI * 2) / 18;
  const distance = 65 + (index % 4) * 17;

  return {
    id: index,
    x: Math.round(Math.cos(angle) * distance),
    y: Math.round(Math.sin(angle) * distance - 28),
    delay: (index % 5) * 35,
    size: 9 + (index % 4) * 4,
    rotate: index * 31,
  };
});

export default function HeartBurstLike({
  onLike,
  disabled = false,
}) {
  const [bursting, setBursting] = useState(false);
  const [working, setWorking] = useState(false);

  const handleLike = async () => {
    if (disabled || working || bursting) return;

    setWorking(true);

    try {
      // First confirm the Like was saved in MongoDB.
      await onLike();

      setBursting(true);

      // Let the full animation play before resetting.
      window.setTimeout(() => {
        setBursting(false);
      }, 1050);
    } catch {
      // Parent displays the API error.
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="ll-heart-wrap">
      <button
        type="button"
        onClick={handleLike}
        disabled={disabled || working || bursting}
        className={`ll-heart-button ${
          bursting ? "ll-heart-active" : ""
        }`}
        aria-label="Like this profile"
      >
        {working ? (
          <FaSpinner className="animate-spin" />
        ) : (
          <>
            <FaHeart className="ll-heart-icon" />
            <span>Like</span>
          </>
        )}
      </button>

      {bursting && (
        <div
          className="ll-heart-explosion"
          aria-hidden="true"
        >
          <div className="ll-heart-flash" />

          <FaHeart className="ll-heart-big" />

          <div className="ll-heart-ring" />

          {particles.map((particle) => (
            <span
              key={particle.id}
              className="ll-heart-particle"
              style={{
                "--tx": `${particle.x}px`,
                "--ty": `${particle.y}px`,
                "--delay": `${particle.delay}ms`,
                "--rotation": `${particle.rotate}deg`,
                "--particle-size": `${particle.size}px`,
              }}
            >
              {particle.id % 4 === 0 ? (
                <FaStar />
              ) : (
                <FaHeart />
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
