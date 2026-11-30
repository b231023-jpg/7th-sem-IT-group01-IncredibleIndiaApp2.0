const express = require('express');
const { getExperiences, getExperienceMeta, getExperienceById } = require('../controllers/experienceController');

const router = express.Router();

router.get('/', getExperiences);
router.get('/meta', getExperienceMeta);
router.get('/:id', getExperienceById);

module.exports = router;
