const { AppError } = require('../utils/appError');
const { asyncHandler } = require('../utils/asyncHandler');
const { serializeRegistration } = require('../utils/registrationSerializer');
const {
  createRegistrations,
  deleteRegistration,
  listRegistrations,
} = require('../services/registrationService');
const { validateCreateRegistrationPayload } = require('../validators/registrationValidators');

const listRegistrationsController = asyncHandler(async (req, res) => {
  const registrations = await listRegistrations({
    user: req.user,
    studentId: req.query.studentId,
  });

  res.status(200).json({
    registrations: registrations.map(serializeRegistration),
  });
});

const createRegistrationsController = asyncHandler(async (req, res) => {
  const validation = validateCreateRegistrationPayload(req.body);

  if (!validation.success) {
    throw new AppError('Invalid registration payload.', 400, validation.errors);
  }

  const registrations = await createRegistrations({
    user: req.user,
    payload: validation.data,
  });

  res.status(201).json({
    registrations: registrations.map(serializeRegistration),
  });
});

const deleteRegistrationController = asyncHandler(async (req, res) => {
  await deleteRegistration({
    user: req.user,
    registrationId: req.params.id,
  });

  res.status(200).json({
    message: 'Course dropped successfully.',
  });
});

module.exports = {
  listRegistrationsController,
  createRegistrationsController,
  deleteRegistrationController,
};

