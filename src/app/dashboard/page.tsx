import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import KanbanBoard from '@/components/KanbanBoard';
import { getAgents, getStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

async function Header({ username }: { username: string }) {
  const store = getStore();
  const agents = getAgents();
  const activeAgent = agents.find(a => a.status === 'working');

  return (
    <header className="border-b border-neutral-800 bg-neutral-950/80 backdrop-blur-sm sticky top-0 z-40">
      <div className="max-w-[1800px] mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <span className="text-2xl">🤖</span>
              Bill Bot Tasks
            </h1>
            {activeAgent && (
              <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-xs text-green-400">
                  {activeAgent.name} working
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="text-sm text-neutral-500">
              Last sync: {new Date(store.lastUpdated).toLocaleTimeString()}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-neutral-400">{username}</span>
              <form action="/api/auth/logout" method="POST">
                <button
                  type="submit"
                  className="px-3 py-1.5 text-sm text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors"
                >
                  Logout
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default async function Dashboard() {
  const session = await getSession();
  
  if (!session) {
    redirect('/');
  }

  return (
    <div className="min-h-screen bg-neutral-950">
      <Header username={session.username} />
      
      <main className="max-w-[1800px] mx-auto px-6 py-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">Task Board</h2>
          <p className="text-neutral-400">Track progress across all agent tasks</p>
        </div>
        
        <KanbanBoard />
      </main>
    </div>
  );
}
