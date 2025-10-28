-- MoodMatch Database Schema
-- OpenWrite PostgreSQL için hazırlanmıştır

-- Kullanıcılar tablosu
CREATE TABLE IF NOT EXISTS "User" (
  id TEXT PRIMARY KEY,
  "sessionId" TEXT UNIQUE NOT NULL,
  mood TEXT NOT NULL,
  "isActive" BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMP DEFAULT NOW(),
  "updatedAt" TIMESTAMP DEFAULT NOW()
);

-- Sohbetler tablosu
CREATE TABLE IF NOT EXISTS "Conversation" (
  id TEXT PRIMARY KEY,
  "user1Id" TEXT NOT NULL,
  "user2Id" TEXT NOT NULL,
  "isActive" BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMP DEFAULT NOW(),
  "updatedAt" TIMESTAMP DEFAULT NOW(),
  CONSTRAINT fk_user1 FOREIGN KEY ("user1Id") REFERENCES "User"(id)
);

-- Mesajlar tablosu
CREATE TABLE IF NOT EXISTS "Message" (
  id TEXT PRIMARY KEY,
  "conversationId" TEXT NOT NULL,
  "senderId" TEXT NOT NULL,
  content TEXT NOT NULL,
  sentiment TEXT,
  "createdAt" TIMESTAMP DEFAULT NOW(),
  CONSTRAINT fk_conversation FOREIGN KEY ("conversationId") REFERENCES "Conversation"(id) ON DELETE CASCADE
);

-- Index'ler
CREATE INDEX IF NOT EXISTS idx_user_sessionId ON "User"("sessionId");
CREATE INDEX IF NOT EXISTS idx_user_isActive ON "User"("isActive");
CREATE INDEX IF NOT EXISTS idx_conversation_user1Id ON "Conversation"("user1Id");
CREATE INDEX IF NOT EXISTS idx_conversation_user2Id ON "Conversation"("user2Id");
CREATE INDEX IF NOT EXISTS idx_message_conversationId ON "Message"("conversationId");
CREATE INDEX IF NOT EXISTS idx_message_createdAt ON "Message"("createdAt");

-- UUID oluşturma fonksiyonu (PostgreSQL)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- UpdatedAt otomatik güncelleme
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger'lar
CREATE TRIGGER update_user_updated_at BEFORE UPDATE ON "User"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_conversation_updated_at BEFORE UPDATE ON "Conversation"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
