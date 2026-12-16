const VALID_ROLES = ['admin', 'teacher', 'student'];

const validateLogin = (req) => {
    const { username, email, password } = req.body;
    const identifier = username || email;
    if (!identifier || typeof identifier !== 'string' || !identifier.trim()) {
        return 'Please provide username or email and password';
    }
    if (!password || typeof password !== 'string') {
        return 'Please provide username or email and password';
    }
    return null;
};

const validateRegister = (req) => {
    const { username, password, role } = req.body;
    if (!username || !password || !role) {
        return 'Please provide all required fields';
    }
    if (typeof username !== 'string' || username.trim().length < 3) {
        return 'Username must be at least 3 characters';
    }
    if (typeof password !== 'string' || password.length < 6) {
        return 'Password must be at least 6 characters';
    }
    if (!VALID_ROLES.includes(role)) {
        return 'Invalid role';
    }
    return null;
};

const validateProfileUpdate = (req) => {
    const { username, new_password } = req.body;
    if (!username || typeof username !== 'string' || username.trim().length < 3) {
        return 'Username must be at least 3 characters';
    }
    if (new_password && (typeof new_password !== 'string' || new_password.length < 6)) {
        return 'New password must be at least 6 characters';
    }
    return null;
};

const validateForgotTeacherPassword = (req) => {
    const { employee_id, email, new_password } = req.body;
    if (!employee_id || !email || !new_password) {
        return 'Employee ID, email, and new password are required';
    }
    if (typeof new_password !== 'string' || new_password.length < 6) {
        return 'New password must be at least 6 characters';
    }
    return null;
};

const validateForgotStudentPassword = (req) => {
    const { roll_number, new_password } = req.body;
    if (!roll_number || !new_password) {
        return 'Roll number and new password are required';
    }
    if (typeof new_password !== 'string' || new_password.length < 6) {
        return 'New password must be at least 6 characters';
    }
    return null;
};

module.exports = {
    validateLogin,
    validateRegister,
    validateProfileUpdate,
    validateForgotTeacherPassword,
    validateForgotStudentPassword
};
