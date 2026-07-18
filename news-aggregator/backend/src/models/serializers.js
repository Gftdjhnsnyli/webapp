function publicUser(user) {
  if (!user) return null;
  const { passwordHash, resetToken, resetTokenExpiresAt, ...safeUser } = user;
  return safeUser;
}

module.exports = { publicUser };
