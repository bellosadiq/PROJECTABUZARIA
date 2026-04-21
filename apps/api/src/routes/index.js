const express = require('express');
const authRoutes = require('./authRoutes');
const auditLogRoutes = require('./auditLogRoutes');
const courseRoutes = require('./courseRoutes');
const departmentRoutes = require('./departmentRoutes');
const registrationRoutes = require('./registrationRoutes');
const reportRoutes = require('./reportRoutes');
const resultRoutes = require('./resultRoutes');
const studentRoutes = require('./studentRoutes');
const systemConfigRoutes = require('./systemConfigRoutes');
const userRoutes = require('./userRoutes');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'srms-api',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/audit-logs', auditLogRoutes);
router.use('/departments', departmentRoutes);
router.use('/students', studentRoutes);
router.use('/courses', courseRoutes);
router.use('/registrations', registrationRoutes);
router.use('/results', resultRoutes);
router.use('/reports', reportRoutes);
router.use('/system-config', systemConfigRoutes);
router.use('/users', userRoutes);

module.exports = router;
