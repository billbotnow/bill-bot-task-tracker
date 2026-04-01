'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Board, BOARDS } from '@/lib/types';
import KanbanBoard from './KanbanBoard';

interface BoardViewProps {
  board: Board;
  username: string;
}

export default function BoardView({ board, username }: BoardViewProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-neutral-950">
      {/* Header */}
      <header className="border-b border-neutral-800 bg-neutral-950/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-xl font-bold text-white flex items-center gap-2 hover:opacity-80 transition-opacity">
                <span className="text-2xl">🤖</span>
                Bill Bot Tasks
              </Link>
              
              {/* Board selector */}
              <div className="flex items-center gap-1 ml-4">
                {BOARDS.map(b => (
                  <Link
                    key={b.id}
                    href={b.id === 'general' ? '/dashboard' : `/board/${b.id}`}
                    className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                      b.id === board.id
                        ? 'bg-neutral-800 text-white'
                        : 'text-neutral-400 hover:text-white hover:bg-neutral-800/50'
                    }`}
                  >
                    <span className="mr-1.5">{b.emoji}</span>
                    {b.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-neutral-400">{username}</span>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 text-sm text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-[1800px] mx-auto px-6 py-6">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">{board.emoji}</span>
            <h2 className="text-2xl font-bold text-white">{board.name}</h2>
          </div>
          <p className="text-neutral-400">{board.description}</p>
        </div>
        
        <KanbanBoard boardId={board.id} />
      </main>
    </div>
  );
}
