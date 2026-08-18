/**
 * Wraps asynchronous controller functions to eliminate boilerplate try-catch blocks.
 * Automatically catches any rejected promises and forwards them to the Express error-handling middleware.
 * 
 * @param {Function} fn - Asynchronous Express middleware/controller function
 * @returns {Function} Express middleware function
 */
module.exports = fn => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};
