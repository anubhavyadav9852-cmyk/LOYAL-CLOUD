type ActivityItem = {
  id: number;
  title: string;
  description: string;
  time: string;
  color?: string;
};

type ActivityTimelineProps = {
  activities?: ActivityItem[];
};

export default function ActivityTimeline({
  activities = [
    {
      id: 1,
      title: "Server Started",
      description: "Survival Server was started successfully.",
      time: "2 minutes ago",
      color: "#22c55e",
    },
    {
      id: 2,
      title: "Backup Completed",
      description: "Automatic backup finished without errors.",
      time: "18 minutes ago",
      color: "#2d8cff",
    },
    {
      id: 3,
      title: "Plugin Installed",
      description: "ViaVersion installed on Survival Server.",
      time: "1 hour ago",
      color: "#f59e0b",
    },
    {
      id: 4,
      title: "User Login",
      description: "Administrator signed in from dashboard.",
      time: "3 hours ago",
      color: "#8b5cf6",
    },
  ],
}: ActivityTimelineProps) {
  return (
    <div
      className="card"
      style={{
        padding: 24,
      }}
    >
      <h2
        style={{
          fontSize: 22,
          fontWeight: 700,
          marginBottom: 24,
        }}
      >
        Recent Activity
      </h2>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {activities.map((activity) => (
          <div
            key={activity.id}
            style={{
              display: "flex",
              gap: 16,
              alignItems: "flex-start",
            }}
          >
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: activity.color,
                marginTop: 6,
                flexShrink: 0,
                boxShadow: `0 0 12px ${activity.color}`,
              }}
            />

            <div
              style={{
                flex: 1,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 16,
                  flexWrap: "wrap",
                }}
              >
                <strong>{activity.title}</strong>

                <span
                  style={{
                    color: "#9eb8dd",
                    fontSize: 13,
                  }}
                >
                  {activity.time}
                </span>
              </div>

              <p
                style={{
                  marginTop: 6,
                  color: "#b5c7e8",
                  lineHeight: 1.6,
                }}
              >
                {activity.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
