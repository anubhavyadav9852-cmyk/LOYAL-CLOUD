import DashboardLayout from "../components/DashboardLayout";
import PageHeader from "../components/PageHeader";
import ResourceUsageCard from "../components/ResourceUsageCard";
import SearchBar from "../components/SearchBar";

export default function NodesPage() {
  return (
    <DashboardLayout>
      <PageHeader
        title="Nodes"
        subtitle="Monitor and manage all physical nodes connected to LoyalLP Cloud."
        action={
          <button className="primary-btn">
            + Add Node
          </button>
        }
      />

      <div
        style={{
          marginBottom: 24,
        }}
      >
        <SearchBar placeholder="Search nodes..." />
      </div>

      <div
        className="grid grid-3"
        style={{
          marginBottom: 28,
        }}
      >
        <ResourceUsageCard
          title="CPU Usage"
          value={42}
        />

        <ResourceUsageCard
          title="RAM Usage"
          value={68}
          color="#22c55e"
        />

        <ResourceUsageCard
          title="Storage Usage"
          value={31}
          color="#f59e0b"
        />
      </div>

      <div
        className="card"
        style={{
          padding: 24,
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
          }}
        >
          <thead>
            <tr>
              <th
                style={{
                  textAlign: "left",
                  paddingBottom: 16,
                  color: "#9eb8dd",
                }}
              >
                Node
              </th>

              <th
                style={{
                  textAlign: "left",
                  paddingBottom: 16,
                  color: "#9eb8dd",
                }}
              >
                Status
              </th>

              <th
                style={{
                  textAlign: "left",
                  paddingBottom: 16,
                  color: "#9eb8dd",
                }}
              >
                CPU
              </th>

              <th
                style={{
                  textAlign: "left",
                  paddingBottom: 16,
                  color: "#9eb8dd",
                }}
              >
                RAM
              </th>

              <th
                style={{
                  textAlign: "left",
                  paddingBottom: 16,
                  color: "#9eb8dd",
                }}
              >
                Storage
              </th>
            </tr>
          </thead>

          <tbody>
            {[
              {
                name: "Node-01",
                status: "Online",
                cpu: "42%",
                ram: "68%",
                storage: "31%",
              },
              {
                name: "Node-02",
                status: "Online",
                cpu: "23%",
                ram: "40%",
                storage: "18%",
              },
              {
                name: "Node-03",
                status: "Offline",
                cpu: "--",
                ram: "--",
                storage: "--",
              },
            ].map((node) => (
              <tr
                key={node.name}
                style={{
                  borderTop: "1px solid #29446f",
                }}
              >
                <td
                  style={{
                    padding: "18px 0",
                    fontWeight: 600,
                  }}
                >
                  {node.name}
                </td>

                <td
                  style={{
                    color:
                      node.status === "Online"
                        ? "#22c55e"
                        : "#ef4444",
                  }}
                >
                  {node.status}
                </td>

                <td>{node.cpu}</td>
                <td>{node.ram}</td>
                <td>{node.storage}</td>
              </
