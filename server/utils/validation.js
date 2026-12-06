const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Remove markup/control characters from free text before it is stored.
 * React escapes text on render, but stripping tags here keeps stored data
 * clean for admin exports and email notifications too.
 */
function sanitizeText(value, maxLength = 3000) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function isValidEmail(value) {
  return typeof value === 'string' && value.length <= 254 && EMAIL_PATTERN.test(value.trim());
}

module.exports = { sanitizeText, isValidEmail };
