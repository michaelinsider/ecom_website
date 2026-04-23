const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    return res.redirect('/auth?redirect=' + encodeURIComponent(req.originalUrl));
  }
  next();
};

module.exports = { requireAuth };
