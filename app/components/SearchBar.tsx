"use client";

type SearchBarProps = {
  placeholder?: string;
};

export default function SearchBar({
  placeholder = "Search servers, nodes, users...",
}: SearchBarProps) {
  return (
    <div
      className="card"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "12px 18px",
        width: "100%",
        maxWidth: "500px",
      }}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle
          cx="11"
          cy="11"
          r="7"
          stroke="#9eb8dd"
          strokeWidth="2"
        />
        <path
          d="M20 20L17 17"
          stroke="#9eb8dd"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      <input
        type="text"
        placeholder={placeholder}
        style={{
          background: "transparent",
          border: "none",
          outline: "none",
          color: "#fff",
          width: "100%",
          fontSize: "15px",
        }}
      />
    </div>
  );
}
