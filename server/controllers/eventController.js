const asyncHandler = require('express-async-handler');
const Event = require('../models/Event');

const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;

function monthBounds(month) {
  const [year, monthNumber] = month.split('-').map(Number);
  return {
    start: new Date(Date.UTC(year, monthNumber - 1, 1)),
    end: new Date(Date.UTC(year, monthNumber, 1)),
  };
}

const listEvents = asyncHandler(async (req, res) => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const month = req.query.month || currentMonth;
  if (!monthPattern.test(month)) {
    return res.status(400).json({ success: false, message: 'Month must use YYYY-MM format' });
  }

  const state = typeof req.query.state === 'string' ? req.query.state.trim() : '';
  const status = req.query.status || '';
  if (state.length > 80 || (status && !['confirmed', 'estimated'].includes(status))) {
    return res.status(400).json({ success: false, message: 'Invalid event filter' });
  }

  const { start, end } = monthBounds(month);
  const filter = { startDate: { $lt: end }, endDate: { $gte: start } };
  if (state) filter.state = state;
  if (status) filter.dateStatus = status;

  const events = await Event.find(filter).sort({ startDate: 1, name: 1 }).limit(200);
  res.json({ success: true, data: events, count: events.length });
});

const getEventMeta = asyncHandler(async (req, res) => {
  const events = await Event.find({}).select('state startDate endDate lastVerifiedAt').sort({ startDate: 1 }).lean();
  const states = [...new Set(events.map((event) => event.state))].sort();
  const months = new Set();
  for (const event of events) {
    const cursor = new Date(event.startDate);
    cursor.setUTCDate(1);
    const last = new Date(event.endDate);
    last.setUTCDate(1);
    while (cursor <= last) {
      months.add(cursor.toISOString().slice(0, 7));
      cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    }
  }
  res.json({
    success: true,
    data: {
      states,
      months: [...months].sort(),
      totalEvents: events.length,
      lastVerifiedAt: events.length
        ? new Date(Math.max(...events.map((event) => event.lastVerifiedAt?.getTime?.() || 0))).toISOString()
        : null,
    },
  });
});

module.exports = { listEvents, getEventMeta };
