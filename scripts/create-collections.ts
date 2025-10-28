/**
 * Appwrite Collections Creation Script
 * Bu script Appwrite'da gerekli collection'ları otomatik olarak oluşturur
 * 
 * REST API kullanarak manuel collection oluşturma
 */

const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://sunday.trackltup.com/v1';
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '68fd5dd80012bbc66ee6'; // Doğru project ID
const apiKey = process.env.APPWRITE_API_KEY || 'standard_56066ed1e61e00feb88e962ebc0a22e4046f67afbb34967fd900dff6e4bda5e493238bcbb396a808a271d5c4b08184cb22d8c4aa5f80264abd2b9ff22debb98507a9efd2cb686afc5784092ebc3acb51d317d5dd9f75294c79e45479ad81e7973e99022c0e163f5a43d5e850cbe3bd6037f5525ef2cca787db8fd4bbaa6186e5';

// Database ID - Appwrite'da database oluşturmalısınız
// Settings > Databases > Create Database
const DATABASE_ID = process.env.APPWRITE_DATABASE_ID || '68ffd043000b49ca4af3'; // Database ID

console.log(`📊 Database ID: ${DATABASE_ID}`);
console.log(`📊 Project ID: ${projectId}\n`);

// REST API helper
async function appwriteApi(method: string, path: string, body?: any) {
  const url = `${endpoint}/${path}`;
  
  const headers: any = {
    'X-Appwrite-Project': projectId,
    'X-Appwrite-Key': apiKey,
    'Content-Type': 'application/json',
  };

  const options: any = {
    method,
    headers,
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(`API Error: ${error.message || response.statusText}`);
  }

  return response.json();
}

// Collection tanımları
const collections = [
  {
    collectionId: 'users',
    name: 'Users',
    permissions: ['read("any")', 'write("any")', 'update("any")', 'delete("any")'],
        attributes: [
          { key: 'sessionId', type: 'string', size: 255, required: true, array: false },
          { key: 'mood', type: 'string', size: 50, required: true, array: false },
          { key: 'isActive', type: 'string', size: 50, required: true, array: false },
          { key: 'createdAt', type: 'string', size: 50, required: true, array: false },
        ],
    indexes: [
      { key: 'idx_sessionId', attributes: ['sessionId'], orders: ['ASC'] },
      { key: 'idx_isActive', attributes: ['isActive'], orders: ['ASC'] },
    ],
  },
  {
    collectionId: 'conversations',
    name: 'Conversations',
    permissions: ['read("any")', 'write("any")', 'update("any")', 'delete("any")'],
        attributes: [
          { key: 'user1Id', type: 'string', size: 255, required: true, array: false },
          { key: 'user2Id', type: 'string', size: 255, required: true, array: false },
          { key: 'isActive', type: 'string', size: 50, required: true, array: false },
          { key: 'createdAt', type: 'string', size: 50, required: true, array: false },
        ],
    indexes: [
      { key: 'idx_user1Id', attributes: ['user1Id'], orders: ['ASC'] },
      { key: 'idx_user2Id', attributes: ['user2Id'], orders: ['ASC'] },
    ],
  },
  {
    collectionId: 'messages',
    name: 'Messages',
    permissions: ['read("any")', 'write("any")', 'update("any")', 'delete("any")'],
        attributes: [
          { key: 'conversationId', type: 'string', size: 255, required: true, array: false },
          { key: 'senderId', type: 'string', size: 255, required: true, array: false },
          { key: 'content', type: 'string', size: 2000, required: true, array: false },
          { key: 'sentiment', type: 'string', size: 50, required: false, array: false },
          { key: 'createdAt', type: 'string', size: 50, required: true, array: false },
        ],
    indexes: [
      { key: 'idx_conversationId', attributes: ['conversationId'], orders: ['ASC'] },
      { key: 'idx_createdAt', attributes: ['createdAt'], orders: ['ASC'] },
    ],
  },
];

async function createCollections() {
  console.log('🚀 Appwrite Collections Oluşturuluyor...\n');

  for (const collectionConfig of collections) {
    try {
      console.log(`📦 ${collectionConfig.name} oluşturuluyor...`);

      // Collection oluştur
      const collection = await appwriteApi(
        'POST',
        `databases/${DATABASE_ID}/collections`,
        {
          collectionId: collectionConfig.collectionId,
          name: collectionConfig.name,
          permissions: collectionConfig.permissions,
        }
      );
      console.log(`✅ Collection oluşturuldu: ${collection.$id}`);

      // Attributes ekle
      for (const attr of collectionConfig.attributes) {
        try {
          let endpoint = '';
          let body: any = {
            key: attr.key,
            required: attr.required,
          };

          if (attr.type === 'string') {
            endpoint = `databases/${DATABASE_ID}/collections/${collectionConfig.collectionId}/attributes/string`;
            body = { ...body, size: attr.size, default: attr.default || '', array: attr.array || false };
          } else if (attr.type === 'boolean') {
            endpoint = `databases/${DATABASE_ID}/collections/${collectionConfig.collectionId}/attributes/boolean`;
            body = { ...body, default: attr.default || false, array: attr.array || false };
          } else if (attr.type === 'datetime') {
            endpoint = `databases/${DATABASE_ID}/collections/${collectionConfig.collectionId}/attributes/datetime`;
            body = { ...body, default: attr.default, array: attr.array || false };
          }

          await appwriteApi('POST', endpoint, body);
          console.log(`   ✓ ${attr.key} attribute eklendi`);
        } catch (error: any) {
          if (error?.message?.includes('already exists') || error?.message?.includes('duplicate')) {
            console.log(`   ⚠ ${attr.key} attribute zaten mevcut`);
          } else {
            console.error(`   ✗ ${attr.key} attribute hatası:`, error.message);
          }
        }
      }

      // Indexes ekle
      for (const index of collectionConfig.indexes) {
        try {
          await appwriteApi(
            'POST',
            `databases/${DATABASE_ID}/collections/${collectionConfig.collectionId}/indexes`,
            {
              key: index.key,
              type: 'key',
              attributes: index.attributes,
              orders: index.orders,
            }
          );
          console.log(`   ✓ ${index.key} index eklendi`);
        } catch (error: any) {
          if (error?.message?.includes('already exists') || error?.message?.includes('duplicate')) {
            console.log(`   ⚠ ${index.key} index zaten mevcut`);
          } else {
            console.error(`   ✗ ${index.key} index hatası:`, error.message);
          }
        }
      }

      console.log(`\n`);
    } catch (error: any) {
      if (error?.message?.includes('already exists')) {
        console.log(`⚠ ${collectionConfig.name} zaten mevcut\n`);
      } else {
        console.error(`❌ Hata: ${error.message}\n`);
      }
    }
  }

  console.log('✨ Tamamlandı!');
}

// Script'i çalıştır
createCollections()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
