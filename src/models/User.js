import { DataTypes } from 'sequelize';

export const DEFAULT_INVENTORY = {
  boxes: {
    small: 19,
    medium: 19,
    large: 15,
    xlarge: 10,
    pet_carrier: 6,
  },
  supplies: {
    bubbleWrap: 19,
    peanuts: 15,
    tape: 14,
    labels: 17,
    leakSeal: 15,
    stamps: 25,
  },
};

export const DEFAULT_UPGRADES = {
  conveyor: 0,
  shelving: 0,
  station: 0,
  equipment: 0,
  materials: 0,
  delivery: 0,
};

export const DEFAULT_SETTINGS = {
  soundEnabled: true,
  showGridCoords: true,
  showCollisionHints: true,
  reducedMotion: false,
};

export function defineUserModel(sequelize) {
  return sequelize.define(
    'User',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      username: {
        type: DataTypes.STRING(40),
        allowNull: false,
        defaultValue: 'Packer #1',
      },
      currency: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 475,
      },
      currentLevel: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      experience: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      dayNumber: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      inventoryJson: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: () => JSON.stringify(DEFAULT_INVENTORY),
        get() {
          const raw = this.getDataValue('inventoryJson');
          try {
            const parsed = JSON.parse(raw);
            return {
              boxes: { ...DEFAULT_INVENTORY.boxes, ...(parsed.boxes || {}) },
              supplies: { ...DEFAULT_INVENTORY.supplies, ...(parsed.supplies || {}) },
            };
          } catch {
            return structuredClone(DEFAULT_INVENTORY);
          }
        },
        set(val) {
          this.setDataValue('inventoryJson', typeof val === 'string' ? val : JSON.stringify(val));
        },
      },
      upgradesJson: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: () => JSON.stringify(DEFAULT_UPGRADES),
        get() {
          const raw = this.getDataValue('upgradesJson');
          try {
            return { ...DEFAULT_UPGRADES, ...JSON.parse(raw) };
          } catch {
            return { ...DEFAULT_UPGRADES };
          }
        },
        set(val) {
          this.setDataValue('upgradesJson', typeof val === 'string' ? val : JSON.stringify(val));
        },
      },
      settingsJson: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: () => JSON.stringify(DEFAULT_SETTINGS),
        get() {
          const raw = this.getDataValue('settingsJson');
          try {
            return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
          } catch {
            return { ...DEFAULT_SETTINGS };
          }
        },
        set(val) {
          this.setDataValue('settingsJson', typeof val === 'string' ? val : JSON.stringify(val));
        },
      },
    },
    {
      tableName: 'users',
      timestamps: true,
    }
  );
}
