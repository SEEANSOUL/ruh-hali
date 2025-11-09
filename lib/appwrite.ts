import { Client, Account, Databases, Storage, ID } from 'appwrite';

// Export Query for dynamic imports
export { Query } from 'appwrite';

// Get environment variables
const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://sunday.trackltup.com/v1';
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '69014484000b6c709dd7';

// Validate configuration
if (!projectId) {
  console.warn('⚠️ NEXT_PUBLIC_APPWRITE_PROJECT_ID is not set!');
}

// Appwrite Client
const client = new Client();

client.setEndpoint(endpoint).setProject(projectId);

// Appwrite Services
export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

// Database & Collection IDs
export const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || '';
export const COLLECTIONS = {
  BOARDS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_BOARDS || 'boards',
  LISTS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_LISTS || 'lists',
  CARDS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_CARDS || 'cards',
  MESSAGES: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_MESSAGES || 'messages',
};

// Validate Database ID
if (!DATABASE_ID && typeof window !== 'undefined') {
  console.error('❌ NEXT_PUBLIC_APPWRITE_DATABASE_ID is not set!');
  console.error('📝 Please create .env.local file with Database ID.');
  console.error('📖 See ENV_OLUSTUR.md for instructions.');
}

// Helper function to generate ID
export const generateId = () => ID.unique();

// Real-time subscriptions
export const subscribeToBoards = (callback: (payload: any) => void) => {
  const clientSub = client.subscribe(`databases.${DATABASE_ID}.collections.${COLLECTIONS.BOARDS}.documents`, callback);
  return clientSub;
};

export const subscribeToLists = (callback: (payload: any) => void) => {
  const clientSub = client.subscribe(`databases.${DATABASE_ID}.collections.${COLLECTIONS.LISTS}.documents`, callback);
  return clientSub;
};

export const subscribeToCards = (callback: (payload: any) => void) => {
  const clientSub = client.subscribe(`databases.${DATABASE_ID}.collections.${COLLECTIONS.CARDS}.documents`, callback);
  return clientSub;
};

// Export client
export default client;