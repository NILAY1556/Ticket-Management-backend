require("dotenv").config();
const bcrypt = require("bcrypt");
const {
	syncDatabase,
	User,
	Role,
	Ticket,
	TicketComment,
	TicketStatusLog,
} = require("./src/models");

(async () => {
	await syncDatabase();

	const existing = await User.findOne();
	if (existing) {
		process.exit(0);
	}

	const managerRole = await Role.findOne({ where: { name: "MANAGER" } });
	const supportRole = await Role.findOne({ where: { name: "SUPPORT" } });
	const userRole = await Role.findOne({ where: { name: "USER" } });

	const hash = (pwd) => bcrypt.hash(pwd, 10);

	const nilay = await User.create({
		name: "Nilay",
		email: "nilay@company.com",
		password: await hash("nilay123"),
		role_id: managerRole.id,
	});
	const mihir = await User.create({
		name: "Mihir",
		email: "mihir@company.com",
		password: await hash("mihir123"),
		role_id: supportRole.id,
	});
	const devansh = await User.create({
		name: "Devansh",
		email: "devansh@company.com",
		password: await hash("devansh123"),
		role_id: supportRole.id,
	});
	const utsav = await User.create({
		name: "Utsav",
		email: "utsav@company.com",
		password: await hash("utsav123"),
		role_id: userRole.id,
	});

	const t1 = await Ticket.create({
		title: "WiFi drops every 10 minutes",
		description:
			"clg wifi disconnects from WiFi every 10 minutes like clockwork.",
		priority: "HIGH",
		status: "IN_PROGRESS",
		created_by: utsav.id,
		assigned_to: mihir.id,
	});

	await TicketStatusLog.create({
		ticket_id: t1.id,
		old_status: "OPEN",
		new_status: "IN_PROGRESS",
		changed_by: mihir.id,
	});

	await TicketComment.create({
		ticket_id: t1.id,
		user_id: mihir.id,
		comment: "On it. not my fault , not the router.",
	});
	await TicketComment.create({
		ticket_id: t1.id,
		user_id: utsav.id,
		comment: "I blamed the router for nothing. Sorry router.",
	});
	await TicketComment.create({
		ticket_id: t1.id,
		user_id: nilay.id,
		comment: "Mihir wrap this up today please.",
	});

	const t2 = await Ticket.create({
		title: "Need Figma access for sprint review",
		description:
			"Can't open the design files for this sprint. Getting an access denied error on the shared Figma link. ft. MayurSir",
		priority: "LOW",
		status: "RESOLVED",
		created_by: utsav.id,
		assigned_to: devansh.id,
	});

	await TicketStatusLog.create({
		ticket_id: t2.id,
		old_status: "OPEN",
		new_status: "IN_PROGRESS",
		changed_by: devansh.id,
	});
	await TicketStatusLog.create({
		ticket_id: t2.id,
		old_status: "IN_PROGRESS",
		new_status: "RESOLVED",
		changed_by: devansh.id,
	});

	await TicketComment.create({
		ticket_id: t2.id,
		user_id: devansh.id,
		comment: "Added you, check your email.",
	});
	await TicketComment.create({
		ticket_id: t2.id,
		user_id: utsav.id,
		comment: "Got it, thanks!",
	});
	process.exit(0);
})();
