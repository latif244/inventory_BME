const COOKIE_OPTIONS = {
  path: "/",
  httpOnly: true,
  sameSite: "none",
  secure: true,
};

const setTokenCookie = (res, token) => {
  res.cookie("token", token, {
    ...COOKIE_OPTIONS,
    expires: new Date(Date.now() + 1000 * 86400), // 1 day
  });
};

const clearTokenCookie = (res) => {
  res.cookie("token", "", {
    ...COOKIE_OPTIONS,
    expires: new Date(0),
  });
};

module.exports = { setTokenCookie, clearTokenCookie };
