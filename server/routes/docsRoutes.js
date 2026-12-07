const express = require('express');
const swaggerUi = require('swagger-ui-express');
const spec = require('../docs/openapi');

const router = express.Router();

router.get('/openapi.json', (req, res) => res.json(spec));

router.use(
  '/',
  swaggerUi.serve,
  swaggerUi.setup(spec, {
    customSiteTitle: 'Incredible India API',
    swaggerOptions: { persistAuthorization: true, displayRequestDuration: true },
  })
);

module.exports = router;
