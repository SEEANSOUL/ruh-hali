const { Client, Databases } = require('appwrite');

const endpoint = 'https://sunday.trackltup.com/v1';
const projectId = '69014484000b6c709dd7';

console.log('🔍 Appwrite Bağlantı Kontrolü\n');
console.log(`Endpoint: ${endpoint}`);
console.log(`Project ID: ${projectId}\n`);

const client = new Client();
client.setEndpoint(endpoint).setProject(projectId);

const databases = new Databases(client);
const { Query } = require('appwrite');

async function checkAppwrite() {
  try {
    console.log('📊 Projeler kontrol ediliyor...\n');
    
    // List databases to find the right ID
    const response = await databases.list();
    
    if (response.databases.length === 0) {
      console.log('❌ Hiç database yok!\n');
      console.log('🔧 ÇÖZÜM:');
      console.log('1. Appwrite Console\'a gidin: https://sunday.trackltup.com');
      console.log('2. Databases → Create Database');
      console.log('3. .env.local dosyasına Database ID\'yi ekleyin\n');
      return;
    }

    console.log(`✅ ${response.databases.length} database bulundu:\n`);
    
    response.databases.forEach((db, index) => {
      console.log(`${index + 1}. Database: ${db.name}`);
      console.log(`   ID: ${db.$id}`);
      console.log(`   Created: ${db.$createdAt}\n`);
    });

    // Check for required collections in each database
    for (const db of response.databases) {
      console.log(`🔍 ${db.name} (${db.$id}) database'sinde collections kontrol ediliyor...\n`);
      
      try {
        // Try to get boards collection
        const boards = await databases.listDocuments(db.$id, 'boards');
        console.log(`✅ boards collection mevcut (${boards.total} belge)`);
      } catch (err) {
        console.log('❌ boards collection bulunamadı');
      }

      try {
        const lists = await databases.listDocuments(db.$id, 'lists');
        console.log(`✅ lists collection mevcut (${lists.total} belge)`);
      } catch (err) {
        console.log('❌ lists collection bulunamadı');
      }

      try {
        const cards = await databases.listDocuments(db.$id, 'cards');
        console.log(`✅ cards collection mevcut (${cards.total} belge)`);
      } catch (err) {
        console.log('❌ cards collection bulunamadı');
      }
    }

    console.log('\n📝 SONRAKI ADIMLAR:');
    console.log('1. .env.local dosyasında doğru Database ID\'yi kullanın');
    console.log('2. Eksik collections varsa oluşturun');
    console.log('3. Detaylı kurulum: APPWRITE_KURULUM.md\n');

  } catch (error) {
    console.error('\n❌ HATA:', error.message);
    
    if (error.code === 401) {
      console.log('\n🔧 ÇÖZÜM:');
      console.log('Project ID yanlış veya yetki yok.');
      console.log('Appwrite Console\'da Project ID\'yi kontrol edin.\n');
    } else if (error.code === 404) {
      console.log('\n🔧 ÇÖZÜM:');
      console.log('Database bulunamıyor.');
      console.log('APPWRITE_KURULUM.md dosyasını takip ederek Database ve Collections oluşturun.\n');
    }
  }
}

checkAppwrite();
