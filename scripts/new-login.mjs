// Makes a new password for /login, and the variables that go with it.
import { randomBytes, scryptSync } from "node:crypto";

const password = randomBytes(18).toString("base64url");
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64);

console.log(`Your password, for your password manager (it isn't stored anywhere):

  ${password}

Variables for .env.local and Railway:

LOG_PASSWORD_HASH=${salt.toString("hex")}:${hash.toString("hex")}
SESSION_SECRET=${randomBytes(32).toString("hex")}`);
