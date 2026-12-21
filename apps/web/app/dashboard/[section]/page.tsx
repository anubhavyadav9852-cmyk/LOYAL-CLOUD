import Card from "../../../components/Card";

const titles: Record<string, string> = {
  servers: "Servers",
  files: "Files",
  nodes: "Nodes",
  settings: "Settings",
};

export default async function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const title = titles[section] ?? "Not found";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{title}</h1>

      <Card className="py-16 text-center">
        <p className="text-lg font-semibold">Coming soon</p>
        <p className="mt-2 text-sm text-muted">
          This section is part of a later phase of LoyalLP Cloud.
        </p>
      </Card>
    </div>
  );
}
