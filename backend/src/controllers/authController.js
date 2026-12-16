const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const register = asyncHandler(async (req, res) => {
    const user = await authService.registerUser(req.body);
    return sendSuccess(res, 201, 'User registered successfully', user);
});

const login = asyncHandler(async (req, res) => {
    const { token, user } = await authService.authenticateUser(req.body);
    return sendSuccess(res, 200, 'Login successful', undefined, { token, user });
});

const getProfile = asyncHandler(async (req, res) => {
    const profile = await authService.getUserProfile(req.user.id);
    return sendSuccess(res, 200, 'Profile fetched', profile);
});

const updateProfile = asyncHandler(async (req, res) => {
    const profile = await authService.updateOwnProfile(req.user.id, req.body);
    return sendSuccess(res, 200, 'Profile updated successfully', profile);
});

const forgotTeacherPassword = asyncHandler(async (req, res) => {
    const result = await authService.resetTeacherPassword(req.user?.id || null, req.body);
    return sendSuccess(res, 200, 'Password reset successfully', result);
});

const forgotStudentPassword = asyncHandler(async (req, res) => {
    const result = await authService.resetStudentPassword(req.user.id, req.body);
    return sendSuccess(res, 200, 'Password reset successfully', result);
});

module.exports = {
    register,
    login,
    getProfile,
    updateProfile,
    forgotTeacherPassword,
    forgotStudentPassword
};
