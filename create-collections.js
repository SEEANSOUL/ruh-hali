const { Client, Databases } = require('appwrite');

const client = new Client();
client
  .setEndpoint('https://sunday.trackltup.com/v1')
  .setProject('69014484000b6c709dd7');

const databases = new Databases(client);
const { ID } = require('appwrite');

const DATABASE_ID = '69014484000b6c709dd7'; // Database ID from .env.local

async function createCollections() {
  console.log('🚀 Collections oluşturuluyor...\n');

  try {
    // Boards Collection
    console.log('📋 Boards collection oluşturuluyor...');
    await databases.createCollection(DATABASE_ID, 'boards', 'Boards');
    
    // Attributes ekle
    await databases.createStringAttribute(DATABASE_ID, 'boards', 'name', 100, true);
    await databases.createStringAttribute(DATABASE_ID, 'boards', 'owner', 36, true);
    await databases.createStringAttribute(DATABASE_ID, 'boards', 'members', 36, false);
    await databases.createDatetimeAttribute(DATABASE_ID, 'boards', 'createdAt', true);

    // Lists Collection
    console.log('📋 Lists collection oluşturuluyor...');
    await databases.createCollection(DATABASE_ID, 'lists', 'Lists');
    
    await databases.createStringAttribute(DATABASE_ID, 'lists', 'boardId', 36, true);
    await databases.createStringAttribute(DATABASE_ID, 'lists', 'title', 100, true);
    await databases.createIntegerAttribute(DATABASE_ID, 'lists', 'order', true);
    await databases.createDatetimeAttribute(DATABASE_ID, 'lists', 'createdAt', true);

    // Cards Collection
    console.log('📋 Cards collection oluşturuluyor...');
    await databases.createCollection(DATABASE_ID, 'cards', 'Cards');
    
    await databases.createStringAttribute(DATABASE_ID, 'cards', 'listId', 36, true);
    await databases.createStringAttribute(DATABASE_ID, 'cards', 'title', 200, true);
    await databases.createStringAttribute(DATABASE_ID, 'cards', 'description', 1000, false);
    await databases.createDatetimeAttribute(DATABASE_ID, 'cards', 'dueDate', false);
    await databases.createStringAttribute(DATABASE_ID, 'cards', 'labels', 500, false);
    await databases.createStringAttribute(DATABASE_ID, 'cards', 'checklists', 1000, false);
    await databases.createStringAttribute(DATABASE_ID, 'cards', 'assignedUsers', 36, false);
    await databases.createStringAttribute(DATABASE_ID, 'cards', 'attachments', 36, false);
    await databases.createDatetimeAttribute(DATABASE_ID, 'cards', 'createdAt', true);

    console.log('\n✅ Tüm collections başarıyla oluşturuldu!');

    // Permissions ayarlama
    console.log('\n⚠️  MANUEL OLARAK YAPILMASI GEREKEN:');
    console.log('1. Appwrite Console\'a gidin');
    console.log('2. Her collection için: Settings → Permissions');
    console.log('3. "Add" butonuna tıklayın: Users (Create, Read, Update, Delete)');
    console.log('\nDetaylı bilgi: APPWRITE_SETUP.md');

  } catch (error) {
    console.error('\n❌ Hata:', error.message);
    console.log('\n💡 İpucu:');
    console.log('1. Database ID\'nin doğru olduğundan emin olun');
    console.log('2. Appwrite Console\'dan manuel olarak collections oluşturabilirsiniz');
    console.log('3. Detaylı kurulum için APPWRITE_SETUP.md dosyasını okuyun');
  }
}

createCollections();
