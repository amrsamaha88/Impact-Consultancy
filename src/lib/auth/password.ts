import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/// A precomputed dummy hash to compare against when a user is not found,
/// so login timing doesn't reveal whether an email exists.
export const DUMMY_HASH =
  "$2a$12$C6UzMDM.H6dfI/f/IKcEeO0RoK6VF.qEs.f9ihb5nRRZmhKvGdISa";
