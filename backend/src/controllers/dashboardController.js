const dashboardService = require('../services/dashboardService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

exports.getDashboardStats = asyncHandler(async (req, res) => {
    const stats = await dashboardService.getDashboardStats(req.user);
    return sendSuccess(res, 200, 'Dashboard stats fetched', stats);
});
