import { scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt=promisify(scryptCallback);
export async function verifyPassword(stored:string,candidate:string){const[salt,expectedHex]=stored.split(':');if(!salt||!expectedHex)return false;const expected=Buffer.from(expectedHex,'hex');const actual=(await scrypt(candidate,salt,expected.length)) as Buffer;return actual.length===expected.length&&timingSafeEqual(actual,expected)}
