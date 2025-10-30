'use client';

import { use } from 'react';
import Board from '@/app/components/Board';

export default function BoardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  
  return <Board boardId={id} />;
}
