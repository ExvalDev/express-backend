import {
  Model,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  DataTypes,
  UUIDV4,
} from 'sequelize';

import { sequelize } from '@/config/sequelize';
import type { Language } from '@/types/enums/Language';

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - email
 *       properties:
 *         id:
 *           type: uuid
 *           description: The auto-generated uuid of the user
 *         name:
 *           type: string
 *           description: The name of the user
 *         surname:
 *           type: string
 *           description: The surname of the user
 *         email:
 *           type: string
 *           description: The email of the user
 *         password:
 *           type: string
 *           description: The password of the user
 *         language:
 *           type: string
 *           description: The language of the user
 *         profileImageUrl:
 *           type: string
 *           description: The profile image url of the user
 *         passwordResetToken:
 *           type: string
 *           description: The password reset token of the user
 *         createdAt:
 *           type: string
 *           format: date
 *           description: The creation date of the user
 *         updatedAt:
 *           type: string
 *           format: date
 *           description: Last update of the user
 */
class User extends Model<
  InferAttributes<User>,
  InferCreationAttributes<User>
> {
  declare id: string;
  declare name: string;
  declare surname: string;
  declare email: string;
  declare password: string;
  declare language: Language;
  declare profileImageUrl: string;
  declare passwordResetToken: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: UUIDV4,
      allowNull: false,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    surname: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    language: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    profileImageUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    passwordResetToken: {
      type: DataTypes.STRING,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    modelName: 'User',
    tableName: 'users',
    timestamps: true,
    sequelize,
  },
);

export default User;
