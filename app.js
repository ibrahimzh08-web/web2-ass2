const express = require('express');
const path = require('node:path');
const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.locals.student = { name: 'Ibrahim Zhumagali', id: '253194' };

app.use((req, res, next) => {
  if (['created', 'updated', 'deleted'].includes(req.query.msg)) res.locals.msg = req.query.msg;
  next();
});

// Order: parsers and static -> logger -> routes -> 404 -> error handler
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(require('./middlewares/logger'));
app.use('/', require('./routes/pages.routes'));
app.use('/campaigns', require('./routes/campaigns.routes'));
app.use('/calculator', require('./routes/calculator.routes'));
app.use('/api', require('./routes/api.routes'));
app.use(require('./middlewares/not-found'));
app.use(require('./middlewares/error-handler'));

module.exports = app;
