const pkg = require('../package.json');

const ERROR_CONTENT = {
  'application/json': { schema: { $ref: '#/components/schemas/Error' } },
};

const SUCCESS_CONTENT = {
  'application/json': {
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: { description: 'Payload described by the operation summary.' },
      },
    },
  },
};

function pathParameters(path) {
  return [...path.matchAll(/\{([A-Za-z0-9_]+)\}/g)].map((match) => ({
    name: match[1],
    in: 'path',
    required: true,
    schema: { type: 'string' },
  }));
}

function operation(tag, [method, path, summary, options = {}]) {
  const {
    isPublic = false,
    optionalAuth = false,
    created = false,
    body = false,
    description,
    successDescription,
    producesCsv = false,
  } = options;

  const result = { tags: [tag], summary, responses: {} };
  if (description) result.description = description;
  if (!isPublic) {
    result.security = optionalAuth ? [{ bearerAuth: [] }, {}] : [{ bearerAuth: [] }];
  }

  const parameters = pathParameters(path);
  if (parameters.length) result.parameters = parameters;

  if (body) {
    result.requestBody = {
      required: true,
      content: { 'application/json': { schema: { type: 'object', additionalProperties: true } } },
    };
  }

  const successStatus = created ? 201 : 200;
  result.responses[successStatus] = producesCsv
    ? {
        description: 'CSV file download (UTF-8 with BOM)',
        content: { 'text/csv': { schema: { type: 'string' } } },
      }
    : { description: successDescription || 'Success', content: SUCCESS_CONTENT };

  if (body) result.responses[400] = { description: 'Validation failed', content: ERROR_CONTENT };
  if (!isPublic) result.responses[401] = { description: 'Missing or invalid credentials', content: ERROR_CONTENT };
  if (!isPublic) result.responses[403] = { description: 'Signed in but not allowed', content: ERROR_CONTENT };
  if (parameters.length) result.responses[404] = { description: 'Resource not found', content: ERROR_CONTENT };
  if (body) result.responses[429] = { description: 'Rate limited', content: ERROR_CONTENT };

  return { method, path, operation: result };
}

const GROUPS = [
  {
    tag: 'System',
    description: 'Health and API documentation.',
    routes: [
      ['get', '/api/health', 'Service health check', { isPublic: true }],
    ],
  },
  {
    tag: 'Auth',
    description: 'Registration, login and the signed-in profile.',
    routes: [
      ['post', '/api/auth/register', 'Register a traveller account', { isPublic: true, created: true, body: true }],
      ['post', '/api/auth/login', 'Sign in and receive a JWT plus an httpOnly cookie', { isPublic: true, body: true }],
      ['post', '/api/auth/logout', 'Clear the session cookie'],
      ['get', '/api/auth/me', 'Read the current user'],
      ['put', '/api/auth/profile', 'Update name, interests, budget tier or language', { body: true }],
    ],
  },
  {
    tag: 'Destinations',
    description: 'Public destination catalogue.',
    routes: [
      ['get', '/api/destinations', 'List destinations with state, category, season, search and pagination', { isPublic: true }],
      ['get', '/api/destinations/meta', 'Filter facets and counts', { isPublic: true }],
      ['get', '/api/destinations/{id}', 'Destination by slug or id', { isPublic: true }],
    ],
  },
  {
    tag: 'Hotels',
    description: 'Public hotel catalogue.',
    routes: [
      ['get', '/api/hotels', 'List hotels with filters', { isPublic: true }],
      ['get', '/api/hotels/meta', 'Hotel filter facets', { isPublic: true }],
      ['get', '/api/hotels/{id}', 'Hotel by slug or id', { isPublic: true }],
    ],
  },
  {
    tag: 'Experiences',
    description: 'Public experiences catalogue.',
    routes: [
      ['get', '/api/experiences', 'List experiences with filters', { isPublic: true }],
      ['get', '/api/experiences/meta', 'Experience filter facets', { isPublic: true }],
      ['get', '/api/experiences/{id}', 'Experience by slug or id', { isPublic: true }],
    ],
  },
  {
    tag: 'Businesses',
    description: 'Local guides and provider listings.',
    routes: [
      ['get', '/api/businesses', 'List approved businesses', { isPublic: true }],
      ['get', '/api/businesses/mine', 'Listings owned by the signed-in provider'],
      ['post', '/api/businesses', 'Create a listing; status starts pending and counters stay server-owned', { created: true, body: true }],
      ['get', '/api/businesses/{id}/availability', 'Guide availability calendar', { isPublic: true }],
      ['put', '/api/businesses/{id}/availability', 'Set availability days for the owner', { body: true }],
      ['get', '/api/businesses/{id}', 'Business by id', { isPublic: true }],
      ['put', '/api/businesses/{id}', 'Update an owned listing (content fields only)', { body: true }],
      ['delete', '/api/businesses/{id}', 'Delete an owned listing'],
      ['post', '/api/businesses/{id}/inquiries', 'Send an inquiry to a provider', { isPublic: true, created: true, body: true }],
    ],
  },
  {
    tag: 'Trips',
    description: 'Private trip plans, sharing, budget, packing and itinerary order. Every route is owner-only unless stated.',
    routes: [
      ['post', '/api/trips', 'Create a trip', { created: true, body: true }],
      ['get', '/api/trips', 'List the caller\'s trips'],
      ['get', '/api/trips/{id}/share', 'Read the share state'],
      ['put', '/api/trips/{id}/share', 'Enable or disable sharing and set link/private visibility', { body: true }],
      ['post', '/api/trips/{id}/share/regenerate', 'Rotate the share token, revoking the old link'],
      ['get', '/api/trips/{id}/budget', 'Participants, expenses, balances and settlement transfers'],
      ['put', '/api/trips/{id}/participants', 'Replace the participant list', { body: true }],
      ['post', '/api/trips/{id}/expenses', 'Add an expense with a payer and split set', { created: true, body: true }],
      ['delete', '/api/trips/{id}/expenses/{expenseId}', 'Delete an expense'],
      ['put', '/api/trips/{id}/packing', 'Save the packing checklist', { body: true }],
      ['put', '/api/trips/{id}/itinerary/order', 'Reorder and renumber itinerary days', { body: true }],
      ['get', '/api/trips/{id}', 'Trip by id (owner or admin)'],
      ['put', '/api/trips/{id}', 'Update trip fields', { body: true }],
      ['delete', '/api/trips/{id}', 'Delete a trip'],
    ],
  },
  {
    tag: 'Saved',
    description: 'The signed-in traveller\'s saved items.',
    routes: [
      ['post', '/api/saved', 'Save a destination, hotel, experience or package', { created: true, body: true }],
      ['get', '/api/saved', 'List saved items'],
      ['delete', '/api/saved/{id}', 'Remove a saved item'],
    ],
  },
  {
    tag: 'AI',
    description: 'Deterministic planning and recommendation helpers. No paid model keys are required.',
    routes: [
      ['post', '/api/ai/plan-trip', 'Build a day-by-day plan from interests, budget and dates', { isPublic: true, body: true }],
      ['post', '/api/ai/recommend', 'Score destinations; adds a saved-item reason when signed in', { optionalAuth: true, body: true }],
      ['post', '/api/ai/chat', 'Answer a travel question from catalogue data', { isPublic: true, body: true }],
      ['get', '/api/ai/evaluation', 'Recommendation evaluation report', { isPublic: true }],
    ],
  },
  {
    tag: 'Packages',
    description: 'Tour packages.',
    routes: [
      ['get', '/api/packages', 'List active packages with destination, price band, duration and sort', { isPublic: true }],
      ['get', '/api/packages/{idOrSlug}', 'Package by slug or id', { isPublic: true }],
    ],
  },
  {
    tag: 'Bookings',
    description: 'Package bookings and guide requests. Amounts and statuses are always computed on the server.',
    routes: [
      ['post', '/api/bookings', 'Create a package booking or guide request', { created: true, body: true }],
      ['get', '/api/bookings/mine', 'The caller\'s booking history'],
      ['get', '/api/bookings/provider', 'Guide requests for the signed-in provider (admin sees all)'],
      ['get', '/api/bookings/{id}', 'Booking visible to its traveller, the listing owner or an admin'],
      ['patch', '/api/bookings/{id}/status', 'Apply an allowed status transition', { body: true }],
      ['post', '/api/bookings/{id}/payment-order', 'Create a Razorpay order for a pending package booking (501 when unconfigured)'],
      ['post', '/api/bookings/{id}/verify-payment', 'Verify the signature and confirm; package bookings only', { body: true }],
    ],
  },
  {
    tag: 'Payments',
    description: 'Legacy standalone payment helpers kept for older clients.',
    routes: [
      ['get', '/api/payments/status', 'Whether Razorpay is configured', { isPublic: true }],
      ['post', '/api/payments/create-order', 'Create a standalone order', { body: true }],
      ['post', '/api/payments/verify', 'Verify a standalone payment signature', { body: true }],
    ],
  },
  {
    tag: 'Reviews',
    description: 'Reviews for destinations, hotels, experiences and businesses.',
    routes: [
      ['get', '/api/reviews', 'Public reviews for one item'],
      ['get', '/api/reviews/mine', 'The caller\'s reviews'],
      ['post', '/api/reviews', 'Create a review; the target must exist and the rating is 1-5', { created: true, body: true }],
      ['put', '/api/reviews/{id}', 'Update an owned review', { body: true }],
      ['delete', '/api/reviews/{id}', 'Delete an owned review'],
    ],
  },
  {
    tag: 'Live travel',
    description: 'Live weather and route data with graceful fallbacks.',
    routes: [
      ['get', '/api/live/destination/{id}', 'Current weather and seasonal guidance', { isPublic: true }],
      ['get', '/api/live/route/{id}', 'Route to a destination', { isPublic: true }],
    ],
  },
  {
    tag: 'Impact',
    description: 'Sustainability impact figures.',
    routes: [['get', '/api/impact', 'Impact summary', { isPublic: true }]],
  },
  {
    tag: 'Events',
    description: 'Festival and event calendar.',
    routes: [
      ['get', '/api/events/meta', 'Event filter facets', { isPublic: true }],
      ['get', '/api/events', 'List events by state and month', { isPublic: true }],
    ],
  },
  {
    tag: 'Feedback',
    description: 'Contact and product feedback.',
    routes: [
      ['post', '/api/feedback', 'Submit feedback (5 messages per 15 minutes)', { isPublic: true, created: true, body: true }],
    ],
  },
  {
    tag: 'Sharing',
    description: 'Public read-only trip sharing, guarded by the share token.',
    routes: [
      ['get', '/api/shared/trips/{token}', 'Read a shared trip; private trips return 404 unless the caller owns them', { optionalAuth: true }],
      ['get', '/api/shared/trips/{token}/qr.png', 'PNG QR code for the share URL', { optionalAuth: true }],
    ],
  },
  {
    tag: 'Community',
    description: 'Reddit-style travel community: boards, posts, threaded comments, votes, reports and saves. Reading is public; writing needs an account.',
    routes: [
      ['get', '/api/community/boards', 'List active community boards', { isPublic: true }],
      ['get', '/api/community/boards/{slug}', 'Board description, rules and counts', { isPublic: true }],
      ['get', '/api/community/posts', 'Community feed sorted by hot, new or top', { optionalAuth: true }],
      ['get', '/api/community/u/{username}', 'Public community profile with posts and comments', { optionalAuth: true }],
      ['get', '/api/community/posts/{id}', 'Read one post with its rendered body', { optionalAuth: true }],
      ['get', '/api/community/posts/{id}/comments', 'Threaded comments, three levels deep', { optionalAuth: true }],
      ['post', '/api/community/uploads', 'Upload up to four JPEG/PNG/WebP images (5 MB each)'],
      ['post', '/api/community/posts', 'Create a post', { created: true, body: true }],
      ['put', '/api/community/posts/{id}', 'Edit an owned post', { body: true }],
      ['delete', '/api/community/posts/{id}', 'Soft-delete an owned post'],
      ['post', '/api/community/posts/{id}/vote', 'Toggle an upvote on a post'],
      ['post', '/api/community/posts/{id}/report', 'Report a post; three pending reports auto-hide it', { created: true, body: true }],
      ['post', '/api/community/posts/{id}/save', 'Save or unsave a post'],
      ['post', '/api/community/posts/{id}/comments', 'Reply to a post', { created: true, body: true }],
      ['put', '/api/community/comments/{id}', 'Edit an owned comment', { body: true }],
      ['delete', '/api/community/comments/{id}', 'Delete an owned comment'],
      ['post', '/api/community/comments/{id}/vote', 'Toggle an upvote on a comment'],
      ['post', '/api/community/comments/{id}/report', 'Report a comment', { created: true, body: true }],
    ],
  },
  {
    tag: 'Admin',
    description: 'Admin console. Every route requires an admin token and appends to the activity log.',
    routes: [
      ['get', '/api/admin/stats', 'Dashboard counts, revenue, growth and sentiment'],
      ['get', '/api/admin/activity', 'Append-only admin activity log'],
      ['get', '/api/admin/bookings/export', 'Download the filtered bookings CSV', { producesCsv: true }],
      ['get', '/api/admin/users', 'Search and page users'],
      ['put', '/api/admin/users/{id}/role', 'Change a user role (not the caller\'s own)', { body: true }],
      ['put', '/api/admin/users/{id}/blocked', 'Block or unblock an account', { body: true }],
      ['get', '/api/admin/businesses', 'Search businesses'],
      ['put', '/api/admin/businesses/{id}/status', 'Approve or suspend a business', { body: true }],
      ['get', '/api/admin/destinations', 'List destinations including unpublished'],
      ['post', '/api/admin/destinations', 'Create a destination', { created: true, body: true }],
      ['put', '/api/admin/destinations/{id}', 'Update a destination', { body: true }],
      ['put', '/api/admin/destinations/{id}/published', 'Publish or unpublish a destination', { body: true }],
      ['delete', '/api/admin/destinations/{id}', 'Delete a destination when no package uses it'],
      ['get', '/api/admin/packages', 'List packages including inactive'],
      ['post', '/api/admin/packages', 'Create a package', { created: true, body: true }],
      ['put', '/api/admin/packages/{id}', 'Update a package', { body: true }],
      ['put', '/api/admin/packages/{id}/active', 'Activate or deactivate a package', { body: true }],
      ['delete', '/api/admin/packages/{id}', 'Delete a package without bookings'],
      ['get', '/api/admin/bookings', 'Search, filter and page bookings'],
      ['patch', '/api/admin/bookings/{id}/status', 'Change any booking status and log it', { body: true }],
      ['get', '/api/admin/reviews', 'Search reviews and filter by sentiment or hidden state'],
      ['put', '/api/admin/reviews/{id}/hidden', 'Hide or unhide a review', { body: true }],
      ['delete', '/api/admin/reviews/{id}', 'Delete a review and recompute ratings'],
      ['get', '/api/admin/feedback', 'Feedback inbox'],
      ['put', '/api/admin/feedback/{id}', 'Update feedback status or note', { body: true }],
      ['get', '/api/admin/community/moderation', 'Community moderation queue grouped by item'],
      ['post', '/api/admin/community/moderate', 'Hide, restore, remove, dismiss or block a community author', { body: true }],
      ['get', '/api/admin/community/boards', 'All community boards including archived'],
      ['post', '/api/admin/community/boards', 'Create a community board', { created: true, body: true }],
      ['put', '/api/admin/community/boards/{id}', 'Edit or archive a board', { body: true }],
    ],
  },
];

const paths = {};
for (const group of GROUPS) {
  for (const route of group.routes) {
    const { method, path, operation: op } = operation(group.tag, route);
    if (!paths[path]) paths[path] = {};
    paths[path][method] = op;
  }
}

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'Incredible India API',
    version: pkg.version,
    description: [
      'HTTP API for the Incredible India travel app.',
      '',
      'Public catalogue routes need no credentials. Protected routes accept either',
      '`Authorization: Bearer <jwt>` (returned by `POST /api/auth/login`) or the httpOnly',
      'session cookie set at login. Booking amounts, listing status and review counters are',
      'computed on the server and cannot be set by a client.',
      '',
      'The spec is checked against the running Express router by',
      '`server/test/openapi.test.js`, so a new route without documentation fails the suite.',
    ].join('\n'),
  },
  servers: [
    { url: '/', description: 'Same origin as the deployed API' },
    { url: 'http://localhost:5000', description: 'Local development' },
  ],
  tags: GROUPS.map((group) => ({ name: group.tag, description: group.description })),
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT from `POST /api/auth/login`.',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Booking not found' },
          stack: { type: 'string', description: 'Only present outside production.' },
        },
        required: ['success', 'message'],
      },
    },
  },
  paths,
};
