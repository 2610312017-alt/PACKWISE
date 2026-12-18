import { DataTypes } from 'sequelize';

export function definePackingResultModel(sequelize) {
  return sequelize.define(
    'PackingResult',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      orderId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
      },
      spaceUtilization: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      wastedSpace: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      packedArea: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      boxArea: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      boxesUsed: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      materialCost: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
      performanceScore: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      starRating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      isSafe: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      safetyIssuesJson: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: '[]',
        get() {
          try {
            return JSON.parse(this.getDataValue('safetyIssuesJson') || '[]');
          } catch {
            return [];
          }
        },
        set(val) {
          this.setDataValue('safetyIssuesJson', typeof val === 'string' ? val : JSON.stringify(val));
        },
      },
      algorithmUsed: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'Manual',
      },
      comparisonJson: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: '{}',
        get() {
          try {
            return JSON.parse(this.getDataValue('comparisonJson') || '{}');
          } catch {
            return {};
          }
        },
        set(val) {
          this.setDataValue('comparisonJson', typeof val === 'string' ? val : JSON.stringify(val));
        },
      },
      reportFile: {
        type: DataTypes.STRING(120),
        allowNull: true,
      },
    },
    {
      tableName: 'packing_results',
      timestamps: true,
    }
  );
}
