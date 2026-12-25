const service = require('../services/campaigns.service');

module.exports = async (req, res, next) => {
  req.item = await service.findById(req.params.id);
  if (!req.item) return next(Object.assign(new Error('Campaign not found'), { status: 404 }));
  next();
};
