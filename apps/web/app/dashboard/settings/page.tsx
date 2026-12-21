import { auth } from "../../../auth";
import Card from "../../../components/Card";

export default async function SettingsPage() {
  const user = (await auth())!.user;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="mt-1 text-sm text-muted">Your account.</p>
      </div>

      <Card className="max-w-xl space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-muted">Username</span>
          <span className="font-medium">{user.name}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Email</span>
          <span className="font-medium">{user.email}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Role</span>
          <span className="font-medium">{user.role === "ADMIN" ? "Administrator" : "User"}</span>
        </div>
      </Card>

      <p className="text-xs text-muted">Password change and two-factor login will be added in a later phase.</p>
    </div>
  );
}
