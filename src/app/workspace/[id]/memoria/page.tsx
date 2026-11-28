import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { loadWorkspaceState } from "@/chat/workspace-state";
import { createClient } from "@/lib/supabase/server";
import { MemoryManager } from "@/memory/memory-manager";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const metadata = { title: "O que a IA lembra" };

export default async function MemoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const state = await loadWorkspaceState(supabase, id);
  if (!state || state.role !== "owner") notFound();
  const agentNames = Object.fromEntries(state.agents.map((a) => [a.id, a.name]));
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="lg-heading-1">O que a IA lembra em {state.workspaceName}</h1>
        <Link href={`/workspace/${id}`} className="lg-btn lg-btn-ghost lg-btn-sm">
          Voltar ao espaço
        </Link>
      </header>
      <p className="text-sm text-ink-muted">
        Preferências e fatos que você pediu para a IA guardar. Só você, dono do espaço, vê esta lista; convidados nunca a veem.
      </p>
      <MemoryManager workspaceId={id} agentNames={agentNames} />
    </main>
  );
}
