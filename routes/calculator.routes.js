const router = require('express').Router();
const c = require('../controllers/calculator.controller');
router.get('/', c.page);
module.exports = router;
