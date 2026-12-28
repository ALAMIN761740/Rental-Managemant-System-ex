// An "expected" error with an HTTP status code. Its message is safe to show to users.
class AppError extends Error {
    constructor(message, statusCode = 400, errors) {
        super(message);
        this.statusCode = statusCode;
        this.errors = errors;
    }
}

export default AppError;
