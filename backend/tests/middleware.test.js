const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret';

const { protect, authorize } = require('../src/middleware/authMiddleware');
const { notFound, errorHandler } = require('../src/middleware/errorMiddleware');
const AppError = require('../src/utils/AppError');

const createMockRes = () => {
    const res = {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        }
    };
    return res;
};

test('protect returns 401 when authorization header is missing', () => {
    const req = { headers: {} };
    const res = createMockRes();
    let nextCalled = false;

    protect(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
    assert.equal(res.body.success, false);
});

test('protect attaches decoded user when Bearer token is valid', () => {
    const token = jwt.sign({ id: 5, role: 'teacher' }, process.env.JWT_SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createMockRes();
    let nextCalled = false;

    protect(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user.id, 5);
    assert.equal(req.user.role, 'teacher');
});

test('authorize blocks unauthorized roles with 403 and allows authorized roles', () => {
    const middleware = authorize('admin', 'teacher');
    const resForbidden = createMockRes();
    let forbiddenNext = false;

    middleware({ user: { id: 1, role: 'student' } }, resForbidden, () => {
        forbiddenNext = true;
    });

    assert.equal(forbiddenNext, false);
    assert.equal(resForbidden.statusCode, 403);

    const resAllowed = createMockRes();
    let allowedNext = false;
    middleware({ user: { id: 2, role: 'teacher' } }, resAllowed, () => {
        allowedNext = true;
    });
    assert.equal(allowedNext, true);
});

test('notFound forwards 404 AppError and errorHandler maps error types', () => {
    let forwardedError = null;
    notFound({ method: 'GET', originalUrl: '/api/missing' }, {}, (err) => {
        forwardedError = err;
    });
    assert.ok(forwardedError instanceof AppError);
    assert.equal(forwardedError.statusCode, 404);

    const dupRes = createMockRes();
    errorHandler({ code: 'ER_DUP_ENTRY', message: 'Duplicate' }, {}, dupRes, () => {});
    assert.equal(dupRes.statusCode, 409);
    assert.equal(dupRes.body.success, false);

    const jwtRes = createMockRes();
    errorHandler({ name: 'TokenExpiredError', message: 'jwt expired' }, {}, jwtRes, () => {});
    assert.equal(jwtRes.statusCode, 401);
});
