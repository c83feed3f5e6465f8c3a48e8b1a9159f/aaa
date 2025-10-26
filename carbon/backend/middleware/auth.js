const jwt = require('jsonwebtoken');
const config = require('../config');

function authRequired(roles) {
  return async function(ctx, next) {
    const authHeader = ctx.headers['authorization'] || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    if (!token) {
      ctx.status = 401;
      ctx.body = { message: 'Unauthorized' };
      return;
    }
    try {
      const payload = jwt.verify(token, config.jwt.secret);
      ctx.state.user = payload;
      if (roles && roles.length > 0 && !roles.includes(payload.role)) {
        ctx.status = 403;
        ctx.body = { message: 'Forbidden' };
        return;
      }
      await next();
    } catch (e) {
      ctx.status = 401;
      ctx.body = { message: 'Invalid token' };
    }
  };
}

module.exports = { authRequired };


