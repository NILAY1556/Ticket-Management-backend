const { body, validationResult } = require('express-validator');
const { Ticket, User, Role, TicketStatusLog } = require('../models');

const STATUS_ORDER = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

const createTicketValidation = [
  body('title').isLength({ min: 5 }).withMessage('Title must be at least 5 characters'),
  body('description').isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('priority').isIn(['LOW', 'MEDIUM', 'HIGH']).withMessage('Priority must be one of: LOW, MEDIUM, HIGH'),
];

const updateStatusValidation = [
  body('status').isIn(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']).withMessage('Invalid status value'),
];

const assignTicketValidation = [
  body('userId').isInt({ min: 1 }).withMessage('userId must be a positive integer'),
];

const createTicket = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const ticket = await Ticket.create({
      title: req.body.title,
      description: req.body.description,
      priority: req.body.priority,
      status: 'OPEN',
      created_by: req.user.id,
    });

    const full = await Ticket.findByPk(ticket.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
      ],
    });

    return res.status(201).json(full);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const getTickets = async (req, res) => {
  let where = {};

  if (req.userRole === 'USER') {
    where = { created_by: req.user.id };
  } else if (req.userRole === 'SUPPORT') {
    where = { assigned_to: req.user.id };
  }

  try {
    const tickets = await Ticket.findAll({
      where,
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
      ],
      order: [['created_at', 'DESC']],
    });
    return res.status(200).json(tickets);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const assignTicket = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    const targetUser = await User.findByPk(req.body.userId, {
      include: [{ model: Role, as: 'role' }],
    });
    if (!targetUser) return res.status(400).json({ error: 'User not found' });
    if (targetUser.role.name === 'USER') {
      return res.status(400).json({ error: 'Tickets cannot be assigned to users with USER role' });
    }

    await ticket.update({ assigned_to: req.body.userId });

    const updated = await Ticket.findByPk(req.params.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
      ],
    });
    return res.status(200).json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const updateTicketStatus = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    const { status } = req.body;
    const fromIdx = STATUS_ORDER.indexOf(ticket.status);
    const toIdx = STATUS_ORDER.indexOf(status);

    if (toIdx !== fromIdx + 1) {
      return res.status(400).json({
        error: `Invalid transition: ${ticket.status} → ${status}. Order: OPEN → IN_PROGRESS → RESOLVED → CLOSED`,
      });
    }

    const oldStatus = ticket.status;
    await ticket.update({ status });

    await TicketStatusLog.create({
      ticket_id: ticket.id,
      old_status: oldStatus,
      new_status: status,
      changed_by: req.user.id,
    });

    const updated = await Ticket.findByPk(req.params.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
      ],
    });
    return res.status(200).json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    await ticket.destroy();
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createTicket, createTicketValidation,
  getTickets,
  assignTicket, assignTicketValidation,
  updateTicketStatus, updateStatusValidation,
  deleteTicket,
};
