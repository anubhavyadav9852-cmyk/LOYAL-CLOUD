"use client";

type CreateServerModalProps = {
  open: boolean;
  onClose?: () => void;
};

export default function CreateServerModal({
  open,
  onClose,
}: CreateServerModalProps) {
  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.65)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
        zIndex: 9999,
      }}
    >
      <div
        className="card"
        style={{
          width: "100%",
          maxWidth: 650,
          padding: 28,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <div>
            <h2
              style={{
                fontSize: 28,
                fontWeight: 700,
              }}
            >
              Create Server
            </h2>

            <p
              style={{
                color: "#9eb8dd",
                marginTop: 6,
              }}
            >
              Deploy a new Minecraft server.
            </p>
          </div>

          <button
            onClick={onClose}
            className="secondary-btn"
          >
            ✕
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gap: 18,
          }}
        >
          <Input
            label="Server Name"
            placeholder="My Survival Server"
          />

          <Input
            label="Minecraft Version"
            placeholder="1.21.11"
          />

          <Input
            label="Software"
            placeholder="Paper"
          />

          <Input
            label="Memory"
            placeholder="4096 MB"
          />

          <Input
            label="Disk Space"
            placeholder="10000 MB"
          />

          <Input
            label="CPU Limit"
            placeholder="200%"
          />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 12,
            marginTop: 28,
            flexWrap: "wrap",
          }}
        >
          <button
            className="secondary-btn"
            onClick={onClose}
          >
            Cancel
          </button>

          <button className="primary-btn">
            Create Server
          </button>
        </div>
      </div>
    </div>
  );
}

function Input({
  label,
  placeholder,
}: {
  label: string;
  placeholder: string;
}) {
  return (
    <div>
      <label
        style={{
          display: "block",
          marginBottom: 8,
          color: "#b5c7e8",
          fontWeight: 600,
        }}
      >
        {label}
      </label>

      <input
        placeholder={placeholder}
        style={{
          width: "100%",
          padding: "14px 16px",
          borderRadius: 10,
          border: "1px solid #29446f",
          background: "#16253f",
          color: "#fff",
          outline: "none",
        }}
      />
    </div>
  );
}
