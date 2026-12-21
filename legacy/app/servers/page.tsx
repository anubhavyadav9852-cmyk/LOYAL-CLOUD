import DashboardLayout from "../components/DashboardLayout";
import PageHeader from "../components/PageHeader";
import SearchBar from "../components/SearchBar";
import ServerCard from "../components/ServerCard";

export default function ServersPage() {
  return (
    <DashboardLayout>
      <PageHeader
        title="Servers"
        subtitle="Manage all of your Minecraft servers from one place."
        action={<button className="primary-btn">+ Create Server</button>}
      />

      <div
        style={{
          marginBottom: 24,
        }}
      >
        <SearchBar placeholder="Search servers..." />
      </div>

      <div
        className="grid"
        style={{
          gap: 20,
        }}
      >
        <ServerCard
          name="Survival"
          type="Paper"
          version="1.21.11"
          players="24 / 100"
          ram="8 GB"
          cpu="31%"
          status="Running"
        />

        <ServerCard
          name="SkyBlock"
          type="Purpur"
          version="1.21.11"
          players="8 / 50"
          ram="6 GB"
          cpu="15%"
          status="Running"
        />

        <ServerCard
          name="Lobby"
          type="Velocity"
          version="3.4"
          players="0 / 500"
          ram="2 GB"
          cpu="2%"
          status="Starting"
        />

        <ServerCard
          name="Creative"
          type="Paper"
          version="1.21.11"
          players="0 / 30"
          ram="4 GB"
          cpu="0%"
          status="Stopped"
        />
      </div>
    </DashboardLayout>
  );
}
