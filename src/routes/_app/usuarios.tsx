import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { userService } from "@/services/api";
import { ErrorState, LoadingState } from "@/components/common/States";
import { formatDate } from "@/lib/status";
import { roleLabel } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_app/usuarios")({
  component: Users,
});

function Users() {
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const { data, isLoading, isError, error } = useQuery({ queryKey: ["users"], queryFn: userService.list });

  const toggleStatus = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => userService.updateStatus(id, active),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("Status do usuário atualizado.");
    },
    onError: mutationError => toast.error((mutationError as Error).message),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Usuários</h1>
          <p className="text-sm text-muted-foreground">Gerencie acessos e perfis da sua organização.</p>
        </div>
        <button
          type="button"
          onClick={() => toast.info("Cadastro administrativo de usuários estará disponível em uma próxima versão.")}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          <UserPlus className="h-4 w-4" /> Novo usuário
        </button>
      </div>

      {isLoading ? <LoadingState /> : isError ? (
        <ErrorState description={(error as Error).message} />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Nome</th>
                  <th className="px-4 py-3 font-medium">E-mail</th>
                  <th className="px-4 py-3 font-medium">Perfil</th>
                  <th className="px-4 py-3 font-medium">Departamento</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Criado em</th>
                  <th className="px-4 py-3 font-medium text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data?.map(user => {
                  const initials = user.name.split(" ").map(part => part[0]).slice(0, 2).join("").toUpperCase();
                  return (
                    <tr key={user.id} className="hover:bg-muted/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">{initials}</span>
                          <span className="font-medium">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">{roleLabel[user.role]}</span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{user.department ?? "—"}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
                          user.active ? "bg-success/10 text-success ring-success/20" : "bg-muted text-muted-foreground ring-border",
                        )}>
                          <span className={cn("h-1.5 w-1.5 rounded-full", user.active ? "bg-success" : "bg-muted-foreground")} />
                          {user.active ? "Ativo" : "Inativo"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDate(user.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        {hasRole("ADMIN") ? (
                          <button
                            onClick={() => toggleStatus.mutate({ id: user.id, active: !user.active })}
                            disabled={toggleStatus.isPending}
                            className="rounded-lg border bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent disabled:opacity-60"
                          >
                            {user.active ? "Inativar" : "Ativar"}
                          </button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
