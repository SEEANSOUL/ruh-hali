import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/appwrite';
import { generateSessionId } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    console.log('📥 Match API called');
    
    const body = await request.json();
    const { mood } = body;

    console.log('📥 Mood:', mood);

    if (!mood) {
      return NextResponse.json({ error: 'Mood gerekli' }, { status: 400 });
    }

    const sessionId = generateSessionId();
    console.log('🔑 Session ID:', sessionId);

    // Mevcut kullanıcıyı kontrol et
    let user = await db.getUserBySessionId(sessionId);
    console.log('👤 User:', user);
    
    if (!user) {
      // Yeni kullanıcı oluştur
      console.log('🆕 Creating new user...');
      user = await db.createUser(sessionId, mood);
      console.log('✅ User created:', user);
    }

    // Uygun mood'a sahip aktif sohbet ara
    console.log('🔍 Finding active conversation...');
    const existingConversation = await db.findActiveConversation(mood, sessionId);
    console.log('💬 Existing conversation:', existingConversation);

    if (existingConversation && existingConversation.user1SessionId) {
      // Eşleşme bulundu
      console.log('🎉 Match found!');
      return NextResponse.json({
        conversationId: existingConversation.id,
        matched: true,
        sessionId,
      });
    }

    // Eşleşme bulunamadı, bekleyen kullanıcı olarak işaretle
    console.log('⏳ Waiting for match...');
    return NextResponse.json({
      waiting: true,
      sessionId,
    });

  } catch (error) {
    console.error('❌ Match API error:', error);
    console.error('Error details:', error instanceof Error ? error.message : error);
    return NextResponse.json({ 
      error: 'Sunucu hatası', 
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}

