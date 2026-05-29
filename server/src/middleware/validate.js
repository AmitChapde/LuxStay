const friendlyFieldNames = {
  'guest.phone': 'Phone number',
  'guest.email': 'Email address',
  'guest.firstName': 'First name',
  'guest.lastName': 'Last name',
  'guest.city': 'City',
  'guest.country': 'Country',
  phone: 'Phone number',
  email: 'Email address',
  checkIn: 'Check-in date',
  checkOut: 'Check-out date',
  rooms: 'Rooms',
  guests: 'Guests',
  roomId: 'Room'
};

const getFieldName = (detail) => {
  const path = detail.path.join('.');
  return friendlyFieldNames[path] || friendlyFieldNames[detail.path.at(-1)] || detail.path.at(-1) || 'This field';
};

const formatValidationMessage = (detail) => {
  const field = getFieldName(detail);

  if (detail.type === 'string.pattern.base' && detail.path.join('.').includes('phone')) {
    return `${field} should contain digits only, without country code or + sign.`;
  }

  if (detail.type === 'date.greater' && detail.path.includes('checkOut')) {
    return 'Check-out date must be after check-in date.';
  }

  if (detail.message.includes('cannot be in the past')) {
    return 'Check-in date cannot be in the past.';
  }

  if (detail.type === 'any.required' || detail.type === 'string.empty') {
    return `${field} is required.`;
  }

  if (detail.type === 'string.email') {
    return 'Enter a valid email address.';
  }

  if (detail.type === 'number.min') {
    return `${field} must be at least ${detail.context?.limit}.`;
  }

  return detail.message.replaceAll('"', '');
};

export const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
      convert: true
    });

    if (error) {
      const details = error.details.map(formatValidationMessage);
      return res.status(400).json({
        message: 'Please correct the highlighted details and try again.',
        errors: details
      });
    }

    req[property] = value;
    next();
  };
};
