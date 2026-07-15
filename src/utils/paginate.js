
import mongoose from 'mongoose';
const getPaginationParams = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const buildPaginatedResponse = (data, totalItems, page, limit) => ({
  data,
  totalItems,
  totalPages: Math.ceil(totalItems / limit) || 1,
  currentPage: page,
});

const paginateQuery = async (model, filter, query, options = {}) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = options.sort || { createdAt: -1 };

  let queryBuilder = model.find(filter).sort(sort).skip(skip).limit(limit);

  if (options.populate) {
    if (Array.isArray(options.populate)) {
      options.populate.forEach((p) => {
        queryBuilder = queryBuilder.populate(p);
      });
    } else {
      queryBuilder = queryBuilder.populate(options.populate);
    }
  }

  if (options.select) {
    queryBuilder = queryBuilder.select(options.select);
  }

  const [data, totalItems] = await Promise.all([
    queryBuilder.exec(),
    model.countDocuments(filter),
  ]);

  return buildPaginatedResponse(data, totalItems, page, limit);
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export {
  getPaginationParams,
  buildPaginatedResponse,
  paginateQuery,
  isValidObjectId,
};
