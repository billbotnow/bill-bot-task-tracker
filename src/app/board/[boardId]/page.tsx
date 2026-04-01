import { redirect, notFound } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { BOARDS, BoardId, BOARD_IDS } from '@/lib/types';
import BoardView from '@/components/BoardView';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ boardId: string }>;
}

export default async function BoardPage({ params }: PageProps) {
  const session = await getSession();
  
  if (!session) {
    redirect('/');
  }
  
  const { boardId } = await params;
  
  // Validate board ID
  if (!BOARD_IDS.includes(boardId as BoardId)) {
    notFound();
  }
  
  const board = BOARDS.find(b => b.id === boardId)!;

  return <BoardView board={board} username={session.username} />;
}

// Generate static params for known boards
export function generateStaticParams() {
  return BOARD_IDS.map(boardId => ({ boardId }));
}
