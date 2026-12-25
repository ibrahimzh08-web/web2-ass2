const router = require('express').Router();
const c = require('../controllers/campaigns.controller');
const validate = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');
const { campaignSchema, querySchema } = require('../services/campaigns.schema');

// form() tells the error handler which view to show again
const form = (view) => (req, res, next) => { res.locals.formView = view; next(); };

router.get('/', form('campaigns/list'), validate(querySchema, 'query'), c.list);
router.get('/new', c.newForm); // must be before /:id
router.post('/', form('campaigns/form'), validate(campaignSchema), c.create);
router.get('/:id', loadItem, c.show);
router.get('/:id/edit', loadItem, c.editForm);
router.post('/:id', loadItem, form('campaigns/form'), validate(campaignSchema), c.update);
router.post('/:id/delete', loadItem, c.remove);
module.exports = router;
