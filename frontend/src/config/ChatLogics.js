export function getSenderFull(user, users) {
  return users.find((member) => member && member._id !== user._id) || { name: "Unavailable user" };
}
