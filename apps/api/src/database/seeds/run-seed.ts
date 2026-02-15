import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { seedDatabase } from './seed';
import * as path from 'path';

// Load environment variables
config({ path: path.join(__dirname, '../../../.env.local') });
config({ path: path.join(__dirname, '../../../.env') });

async function runSeed() {
  const dataSource = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    synchronize: false,
    logging: false,
  });

  try {
    console.log('🔌 Connecting to database...');
    await dataSource.initialize();
    console.log('✓ Connected\n');

    await seedDatabase(dataSource);

    await dataSource.destroy();
    console.log('✓ Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error running seed:', error);
    await dataSource.destroy();
    process.exit(1);
  }
}

runSeed();
