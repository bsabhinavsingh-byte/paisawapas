// Generates the two secrets the app refuses to run in production without.
//
//   node scripts/genkeys.mjs >> .env.local
//
// PII_FINGERPRINT_PEPPER  HMAC pepper for blind indexes and IP hashing.
// PII_ENCRYPTION_KEY      pgcrypto symmetric key for PAN / DOB at rest.
//
// In development the app mints an ephemeral pepper and warns. In production it
// refuses to start without a real one, because a guessable pepper makes the PAN
// keyspace brute-forceable and defeats the point of storing fingerprints.
//
// Rotating PII_FINGERPRINT_PEPPER invalidates every existing fingerprint;
// rotating PII_ENCRYPTION_KEY makes existing ciphertext unreadable. Treat both
// as permanent once real user data exists, and plan a migration if either must
// change.

import { randomBytes } from 'node:crypto';

const key = () => randomBytes(32).toString('hex');

console.log(`PII_FINGERPRINT_PEPPER=${key()}`);
console.log(`PII_ENCRYPTION_KEY=${key()}`);
