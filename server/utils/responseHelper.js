/**
 * Standardized API response envelope helpers.
 */

export function sendSuccess(res, data, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
  });
}

export function sendCreated(res, data) {
  return sendSuccess(res, data, 201);
}
