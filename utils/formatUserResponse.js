const formatUserResponse = (user) => {
  const { _id, name, email, photo, phone, bio } = user;
  return { _id, name, email, photo, phone, bio };
};

module.exports = formatUserResponse;
