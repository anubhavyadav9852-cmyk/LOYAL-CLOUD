"use client";

type FileItem = {
  name: string;
  type: "folder" | "file";
  size: string;
  modified: string;
};

type FileManagerProps = {
  path?: string;
  files?: FileItem[];
};

export default function FileManager({
  path = "/home/container",
  files = [
    {
      name: "plugins",
      type: "folder",
      size: "--",
      modified: "Today",
    },
    {
      name: "world",
      type: "folder",
      size: "--",
      modified: "Today",
    },
    {
      name: "logs",
      type: "folder",
      size: "--",
      modified: "Yesterday",
    },
    {
      name: "server.properties",
      type: "file",
      size: "5 KB",
      modified: "Today",
    },
    {
      name: "paper.yml",
      type: "file",
      size: "12 KB",
      modified: "Today",
    },
    {
      name: "eula.txt",
      type: "file",
      size: "1 KB",
      modified: "Today",
    },
  ],
}: FileManagerProps) {
  return (
    <div className="card" style={{ overflow: "hidden" }}>
      <div
        style={{
          padding: "18px 22px",
          borderBottom: "1px solid #29446f",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h2
            style={{
              fontSize: "22px",
              fontWeight: 700,
            }}
          >
            File Manager
          </h2>

          <p
            style={{
              color: "#9eb8dd",
              marginTop: "4px",
              wordBreak: "break-all",
            }}
          >
            {path}
          </p>
        </div>

        <button className="primary-btn">
          Upload
        </button>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table
          style={{
