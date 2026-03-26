import User from "../models/user.js";
//rechercher un utilisateur avec son email
const findUserByEmail = async (email) => {
  const user = await User.findOne({ where: { email } });
  if (user) {
    return user; //retourner l'utilisateur et la table qui l'abrite
  }
  return null;
};

export default findUserByEmail;
