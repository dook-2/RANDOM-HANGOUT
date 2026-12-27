import * as core from './001_core.js';
import * as invitations from './002_invitation_security.js';
import * as sessions from './003_sessions.js';
import * as inviteIpRateLimit from './004_invite_ip_rate_limit.js';
import * as normalizedRecords from './005_normalized_records.js';

export const migrations = [core, invitations, sessions, inviteIpRateLimit, normalizedRecords];
