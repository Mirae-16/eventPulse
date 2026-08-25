const filter = {};

if (category) filter.category = category;
if (city) filter.city = city;

if (startDate || endDate) {
  filter.date = {};
  if (startDate) filter.date.$gte = new Date(startDate);
  if (endDate)   filter.date.$lte = new Date(endDate);
}

const pageNum  = parseInt(page)  || 1;
const limitNum = parseInt(limit) || 10;
const skip     = (pageNum - 1) * limitNum;

const [data, total] = await Promise.all([
  Event.find(filter).skip(skip).limit(limitNum),
  Event.countDocuments(filter)
]);

const totalPages = Math.ceil(total / limitNum);

const allowedSortFields = ['date', 'registrations'];
const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'date';
const sortDirection = order === 'desc' ? -1 : 1;

const sort = { [sortField]: sortDirection };

if (search) {
  filter.$or = [
    { title:       { $regex: search, $options: 'i' } },
    { description: { $regex: search, $options: 'i' } }
  ];
}

// GET /api/events
const data = await Event.find(filter)
  .populate('category')
  .sort(sort)
  .skip(skip)
  .limit(limitNum);

// GET /api/events/:id
const event = await Event.findById(id)
  .populate('category')
  .populate('organizer');