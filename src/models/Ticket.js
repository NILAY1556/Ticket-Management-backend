const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Ticket = sequelize.define('Ticket', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: { len: [5, 255] },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: { len: [10, 65535] },
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'OPEN',
    validate: { isIn: [['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']] },
  },
  priority: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'MEDIUM',
    validate: { isIn: [['LOW', 'MEDIUM', 'HIGH']] },
  },
  created_by: { type: DataTypes.INTEGER, allowNull: false },
  assigned_to: { type: DataTypes.INTEGER, allowNull: true, defaultValue: null },
}, { tableName: 'tickets', timestamps: true, createdAt: 'created_at', updatedAt: false });

module.exports = Ticket;
