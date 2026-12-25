module.exports = (req, res, next) => next(Object.assign(new Error('Page not found'), { status: 404 }));
