const AppError = require('../utils/AppError');

const validate = (validatorFn) => (req, res, next) => {
    const errorMessage = validatorFn(req);
    if (errorMessage) {
        return next(new AppError(errorMessage, 400));
    }
    return next();
};

module.exports = validate;
