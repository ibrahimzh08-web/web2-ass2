const NAMES = { 400: 'ValidationError', 404: 'NotFound', 409: 'Conflict', 500: 'InternalServerError' };
const text = (v) => (typeof v === 'string' ? v : '');

module.exports = (err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err.stack);
  const message = status === 500 ? 'Something went wrong' : err.message;

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(status).json({ error: NAMES[status] || 'Error', message, details: err.errors });
  }
  const view = res.locals.formView;
  if (view && err.errors) {
    const source = view === 'campaigns/list' ? req.query : req.body || {};
    const values = Object.fromEntries(Object.entries(source).map(([k, v]) => [k, text(v)]));
    return res.status(status).render(view, { item: req.item || null, items: [], values, errors: err.errors });
  }
  res.status(status).render('error', { status, message });
};
