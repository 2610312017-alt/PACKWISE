import { DataTypes } from 'sequelize';

export function defineOrderModel(sequelize) {
  return sequelize.define(
    'Order',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      orderCode: {
        type: DataTypes.STRING(16),
        allowNull: false,
      },
      customerName: {
        type: DataTypes.STRING(60),
        allowNull: false,
        defaultValue: 'Maya Lin',
      },
      customerType: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: 'common',
      },
      gameMode: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'depot',
      },
      levelNumber: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      orderStatus: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'pending',
      },
      boxUsed: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },
      totalEarnings: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      efficiencyBonus: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      completionTime: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      timeLimit: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 180,
      },
      notes: {
        type: DataTypes.STRING(200),
        allowNull: true,
      },
    },
    {
      tableName: 'orders',
      timestamps: true,
    }
  );
}
