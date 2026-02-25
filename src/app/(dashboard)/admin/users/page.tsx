import { requireAdmin } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/layout/header";
import { Badge } from "@/components/ui/badge";

export default async function AdminUsersPage() {
  const session = await requireAdmin();

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true },
  });

  const users = await prisma.user.findMany({
    include: {
      _count: {
        select: { sessions: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <Header
        userName={user?.name}
        title="Users"
        subtitle={`${users.length} registered users`}
      />
      <div className="p-8">
        <div className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">
                  Sessions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">
                  Joined
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr
                  key={u.id}
                  className="border-b border-neutral-50 last:border-0"
                >
                  <td className="px-6 py-3 text-neutral-900 font-medium">
                    {u.name || "—"}
                  </td>
                  <td className="px-6 py-3 text-neutral-500">{u.email}</td>
                  <td className="px-6 py-3">
                    <Badge
                      variant={u.role === "ADMIN" ? "default" : "secondary"}
                      className={
                        u.role === "ADMIN"
                          ? "bg-brand-600 text-white text-xs"
                          : "text-xs"
                      }
                    >
                      {u.role}
                    </Badge>
                  </td>
                  <td className="px-6 py-3 text-neutral-500">
                    {u._count.sessions}
                  </td>
                  <td className="px-6 py-3 text-neutral-400 text-xs">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
