import { Client, Databases, ID, Query } from 'appwrite';

// Appwrite Client
const client = new Client();

client
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://sunday.trackltup.com/v1')
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '68fd5dd80012bbc66ee6');

const databases = new Databases(client);

// Database ID
const DATABASE_ID = '68ffd043000b49ca4af3';

// Collections
const COLLECTIONS = {
  USERS: 'users',
  CONVERSATIONS: 'conversations',
  MESSAGES: 'messages',
};

// Helper function to generate ID
export function generateId(): string {
  return ID.unique();
}

// Database operations
export const db = {
  // User operations
  createUser: async (sessionId: string, mood: string) => {
    try {
      const user = await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.USERS,
        ID.unique(),
        {
          sessionId,
          mood,
          isActive: '1', // Boolean yerine string
          createdAt: new Date().toISOString(),
        }
      );
      return user;
    } catch (error) {
      console.error('createUser error:', error);
      throw error;
    }
  },

  getUserBySessionId: async (sessionId: string) => {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.USERS,
        [Query.equal('sessionId', sessionId)]
      );
      return response.documents.length > 0 ? response.documents[0] : null;
    } catch (error) {
      console.error('getUserBySessionId error:', error);
      return null;
    }
  },

  // Conversation operations
  createConversation: async (user1Id: string, user2Id: string) => {
    try {
      const conversation = await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.CONVERSATIONS,
        ID.unique(),
        {
          user1Id,
          user2Id,
          isActive: '1', // Boolean yerine string
          createdAt: new Date().toISOString(),
        }
      );
      return conversation;
    } catch (error) {
      console.error('createConversation error:', error);
      throw error;
    }
  },

  findActiveConversation: async (mood: string, excludeSessionId?: string) => {
    try {
      // Aynı mood'a sahip kullanıcıları bul
      const queries = [
        Query.equal('mood', mood),
        Query.equal('isActive', '1'), // Appwrite boolean için string
      ];
      
      if (excludeSessionId) {
        queries.push(Query.notEqual('sessionId', excludeSessionId));
      }
      
      const users = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.USERS,
        queries
      );

      if (users.documents.length > 0) {
        const waitingUser = users.documents[0];
        // Bu kullanıcı için aktif bir conversation ara
        const conversations = await databases.listDocuments(
          DATABASE_ID,
          COLLECTIONS.CONVERSATIONS,
          [
            Query.equal('isActive', '1'), // Appwrite boolean için string
          ]
        );

        if (conversations.documents.length === 0) {
          return {
            id: null,
            user1SessionId: waitingUser.sessionId,
          };
        }
      }

      return null;
    } catch (error) {
      console.error('findActiveConversation error:', error);
      return null;
    }
  },

  // Message operations
  createMessage: async (
    conversationId: string,
    senderId: string,
    content: string,
    sentiment?: string
  ) => {
    try {
      const message = await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.MESSAGES,
        ID.unique(),
        {
          conversationId,
          senderId,
          content,
          sentiment,
          createdAt: new Date().toISOString(),
        }
      );
      return message;
    } catch (error) {
      console.error('createMessage error:', error);
      throw error;
    }
  },

  getMessages: async (conversationId: string) => {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.MESSAGES,
        [Query.equal('conversationId', conversationId)]
      );
      return response.documents;
    } catch (error) {
      console.error('getMessages error:', error);
      return [];
    }
  },

  // Real-time subscription (optional)
  subscribeToMessages: (conversationId: string, callback: (message: any) => void) => {
    // Appwrite real-time kullanılabilir
    // Şimdilik Socket.io kullanıyoruz
    console.log('subscribeToMessages:', conversationId);
  },
};

export default db;
