/**
 * Real, well-known external booking sites. Kept in one file so every link can
 * be audited and updated in one place. We deliberately use top-level search
 * pages rather than invented deep links that may 404.
 */
export const EXTERNAL_BOOKING_LINKS = [
  {
    id: 'trains',
    labelKey: 'external.trainsLabel',
    bodyKey: 'external.trainsBody',
    url: 'https://www.irctc.co.in/nget/train-search',
  },
  {
    id: 'flights',
    labelKey: 'external.flightsLabel',
    bodyKey: 'external.flightsBody',
    url: 'https://www.makemytrip.com/flights/',
  },
  {
    id: 'stays',
    labelKey: 'external.staysLabel',
    bodyKey: 'external.staysBody',
    url: 'https://www.booking.com/',
  },
  {
    id: 'tours',
    labelKey: 'external.toursLabel',
    bodyKey: 'external.toursBody',
    url: 'https://www.makemytrip.com/holidays-india/',
  },
];
