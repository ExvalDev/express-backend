import logger from '@/config/winston';
import MagicLink from '@/models/MagicLink';
import User from '@/models/User';

const options = {
  constraints: true,
  onDelete: 'CASCADE',
};

export const createAssociations = () => {
  User.hasMany(MagicLink, { ...options, foreignKey: 'userId' });
  MagicLink.belongsTo(User, { ...options, foreignKey: 'userId' });

  logger.info('Associations created successfully');
};
