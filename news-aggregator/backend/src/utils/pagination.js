function getPagination(query = {}) {
  const page = Math.max(1, Number.parseInt(query.page || '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit || '20', 10) || 20));
  return { page, limit, start: (page - 1) * limit };
}

function paginate(items, query = {}) {
  const { page, limit, start } = getPagination(query);
  const total = items.length;
  return {
    items: items.slice(start, start + limit),
    pagination: {
      page,
      limit,
      total,
      pages: total ? Math.ceil(total / limit) : 0,
    },
  };
}

module.exports = { getPagination, paginate };
