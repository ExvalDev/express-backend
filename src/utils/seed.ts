import logger from '@/config/winston';

async function seedData() {
  try {
    if(process.env.NODE_ENV !== 'production') {
    logger.info('Seed data created successfully');
    }
  } catch (error) {
    logger.error('Error seeding data:', error);
  }
}

export default seedData;
