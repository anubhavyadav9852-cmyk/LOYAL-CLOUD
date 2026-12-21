import { FolderOpen } from "lucide-react";
import Link from "next/link";
import { auth } from "../../../auth";
import Card from "../../../components/Card";
import { prisma } from "../../../lib/db";

export const dynamic = "force-dynamic";

/** Files live inside each server, so this page links to every server's file manager. */
export default async function FilesPage() {
  const user = (await auth())!.user;

  const servers = await prisma.server.findMany({
    where: user.role === "ADMIN" ? {} : { ownerId: user.id },
    include: { node: { select: { name: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Files</h1>
        <p className="mt-1 text-sm text-muted">Choose a server to browse and edit its files.</p>
      </div>

      {servers.length === 0 ? (
        <Card className="py-12 text-center text-sm text-muted">You have no servers yet.</Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {servers.map((s) => (
            <Link key={s.id} href={`/dashboard/servers/${s.id}`}>
              <Card className="flex items-center gap-3 transition hover:border-primary">
                <FolderOpen className="text-primary" size={20} />
                <div>
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-xs text-muted">{s.node.name}</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
