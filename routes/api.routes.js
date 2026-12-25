const router = require('express').Router();
const campaigns = require('../controllers/campaigns.controller');
const calculator = require('../controllers/calculator.controller');
const validate = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');
const { querySchema } = require('../services/campaigns.schema');

router.get('/campaigns', validate(querySchema, 'query'), campaigns.list);
router.get('/campaigns/:id', loadItem, campaigns.show);
router.get('/calculate', calculator.api);
module.exports = router;
