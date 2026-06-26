function validateTicketSubmission(req, res, next) {
  const { name, email, description } = req.body;
  const errors = [];

  if (!name || name.trim().length < 2) errors.push('Name is required (min 2 chars)');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Valid email is required');
  if (!description || description.trim().length < 10) errors.push('Description is required (min 10 chars)');

  if (errors.length) return res.status(400).json({ errors });
  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body;
  const errors = [];

  if (!email) errors.push('Email is required');
  if (!password) errors.push('Password is required');

  if (errors.length) return res.status(400).json({ errors });
  next();
}

module.exports = { validateTicketSubmission, validateLogin };
