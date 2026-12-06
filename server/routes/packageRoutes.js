const express = require('express');
const { getPackages, getPackageByIdOrSlug } = require('../controllers/packageController');

const router = express.Router();

router.get('/', getPackages);
router.get('/:idOrSlug', getPackageByIdOrSlug);

module.exports = router;
