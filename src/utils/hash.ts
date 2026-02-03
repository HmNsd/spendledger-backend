import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

export const hashPassword = (p: string) => {
  const salt = bcrypt.genSaltSync(SALT_ROUNDS);
  return bcrypt.hashSync(p, salt);
};
export const comparePassword = (p: string, h: string) =>
  bcrypt.compare(p, h);
