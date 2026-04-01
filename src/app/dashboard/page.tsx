import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { BOARDS } from '@/lib/types';
import BoardView from '@/components/BoardView';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const session = await getSession();
  
  if (!session) {
    redirect('/');
  }

  const generalBoard = BOARDS.find(b => b.id === 'general')!;

  return <BoardView board={generalBoard} username={session.username} />;
}
