import {
  Model,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  DataTypes,
  ForeignKey,
  UUIDV4,
} from 'sequelize';

import { sequelize } from '@/config/sequelize';
import User from '@/models/User';

/**
 * @swagger
 * components:
 *   schemas:
 *     MagicLink:
 *       type: object
 *       required:
 *         - token
 *         - verified
 *         - profileId
 *         - expiresAt
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated uuid of the magic link
 *         token:
 *           type: string
 *           description: The token of the magic link
 *         verified:
 *          type: boolean
 *          description: The verification status of the magic link
 *         profileId:
 *           type: string
 *           format: uuid
 *           description: The uuid of the profile
 *         expiresAt:
 *           type: string
 *           format: date
 *           description: The expiration date of the magic link
 *         createdAt:
 *           type: string
 *           format: date
 *           description: The creation date of the user
 *         updatedAt:
 *           type: string
 *           format: date
 *           description: Last update of the user
 */
class MagicLink extends Model<
  InferAttributes<MagicLink>,
  InferCreationAttributes<MagicLink>
> {
  declare id: string;
  declare token: string;
  declare verified: boolean;
  declare userId: CreationOptional<ForeignKey<User['id']>>;
  declare email: string;
  declare expiresAt: Date;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

MagicLink.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: UUIDV4,
      allowNull: false,
      primaryKey: true,
    },
    token: {
      type: DataTypes.STRING,
    },
    verified: {
      type: DataTypes.BOOLEAN,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: User,
        key: 'id',
      },
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    expiresAt: {
      type: DataTypes.DATE,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    modelName: 'MagicLink',
    tableName: 'magicLinks',
    timestamps: true,
    sequelize,
  },
);

export default MagicLink;
