const service = require('../services/campaigns.service');
const isApi = (req) => req.baseUrl === '/api';

exports.list = async (req, res) => {
  const items = await service.list(req.query);
  if (isApi(req)) return res.json(items);
  res.render('campaigns/list', { items, values: req.query, errors: {} });
};
exports.show = (req, res) => {
  if (isApi(req)) return res.json(req.item);
  res.render('campaigns/show', { item: req.item });
};
exports.newForm = (req, res) => res.render('campaigns/form', { item: null, values: {}, errors: {} });
exports.editForm = (req, res) => res.render('campaigns/form', { item: req.item, values: req.item, errors: {} });
exports.create = async (req, res) => {
  const item = await service.create(req.body);
  res.redirect(303, `/campaigns/${item.id}?msg=created`);
};
exports.update = async (req, res) => {
  await service.update(req.item, req.body);
  res.redirect(303, `/campaigns/${req.item.id}?msg=updated`);
};
exports.remove = async (req, res) => {
  await service.remove(req.item.id);
  res.redirect(303, '/campaigns?msg=deleted');
};
