const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TicketStatusLog = sequelize.define('TicketStatusLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  ticket_id: { type: DataTypes.INTEGER, allowNull: false },
  old_status: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { isIn: [['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']] },
  },
  new_status: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { isIn: [['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']] },
  },
  changed_by: { type: DataTypes.INTEGER, allowNull: false },
  changed_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { tableName: 'ticket_status_logs', timestamps: false });

module.exports = TicketStatusLog;
