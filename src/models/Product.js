import { DataTypes } from 'sequelize';

export function defineProductModel(sequelize) {
  return sequelize.define(
    'Product',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      orderId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      catalogId: {
        type: DataTypes.STRING(40),
        allowNull: false,
        defaultValue: 'book',
      },
      name: {
        type: DataTypes.STRING(60),
        allowNull: false,
      },
      width: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      height: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      weight: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0.5,
      },
      category: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'normal',
      },
      rotationAllowed: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      isWrapped: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      isSealed: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      isFolded: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      posX: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      posY: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      rotation: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      tableName: 'products',
      timestamps: false,
    }
  );
}
