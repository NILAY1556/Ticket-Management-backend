const { body, validationResult } = require('express-validator');
const { TicketComment, Ticket, User } = require('../models');

const addCommentValidation = [
  body('comment').notEmpty().withMessage('Comment text is required'),
];

const editCommentValidation = [
  body('comment').notEmpty().withMessage('Comment text is required'),
];

const hasTicketAccess = (ticket, user, role) => {
  if (role === 'MANAGER') return true;
  if (role === 'SUPPORT' && ticket.assigned_to === user.id) return true;
  if (role === 'USER' && ticket.created_by === user.id) return true;
  return false;
};

const addComment = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (!hasTicketAccess(ticket, req.user, req.userRole)) {
      return res.status(403).json({ error: 'Forbidden: no access to this ticket' });
    }

    const comment = await TicketComment.create({
      ticket_id: ticket.id,
      user_id: req.user.id,
      comment: req.body.comment,
    });

    const full = await TicketComment.findByPk(comment.id, {
      include: [{ model: User, as: 'author', attributes: ['id', 'name', 'email'] }],
    });
    return res.status(201).json(full);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const getComments = async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (!hasTicketAccess(ticket, req.user, req.userRole)) {
      return res.status(403).json({ error: 'Forbidden: no access to this ticket' });
    }

    const comments = await TicketComment.findAll({
      where: { ticket_id: req.params.id },
      include: [{ model: User, as: 'author', attributes: ['id', 'name', 'email'] }],
      order: [['created_at', 'ASC']],
    });
    return res.status(200).json(comments);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const editComment = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const comment = await TicketComment.findByPk(req.params.id, {
      include: [{ model: User, as: 'author', attributes: ['id', 'name', 'email'] }],
    });
    if (!comment) return res.status(404).json({ error: 'Comment not found' });
    if (req.userRole !== 'MANAGER' && comment.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden: not your comment' });
    }

    await comment.update({ comment: req.body.comment });
    return res.status(200).json(comment);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteComment = async (req, res) => {
  try {
    const comment = await TicketComment.findByPk(req.params.id);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });
    if (req.userRole !== 'MANAGER' && comment.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden: not your comment' });
    }

    await comment.destroy();
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { addComment, addCommentValidation, getComments, editComment, editCommentValidation, deleteComment };
