'use client';

import Board from '@/app/components/Board';

export default function BoardPage({ params }: { params: { id: string } }) {
  return <Board boardId={params.id} />;
}
