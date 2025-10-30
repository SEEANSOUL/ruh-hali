'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useBoardStore } from '@/store/boardStore';
import AuthForm from './components/AuthForm';
import BoardsList from './components/BoardsList';

export default function Home() {
  const { currentUser } = useBoardStore();
  const router = useRouter();

  return currentUser ? <BoardsList /> : <AuthForm />;
}