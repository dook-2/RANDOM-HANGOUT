const SUBJECT_KEYS = new Set(['senderId', 'userId', 'sub', 'hostSub']);
const MEMBER_NAME_KEYS = new Set([
  'n', 'by', 'owner', 'winner', 'assignee', 'reviewedBy',
  'modifiedBy', 'updatedBy', 'createdBy', 'closedBy', 'finalizedBy',
  'deletedBy', 'hostName'
]);

export function anonymizeMemberData(value, subject, memberName, key = '') {
  if (typeof value === 'string') {
    if (SUBJECT_KEYS.has(key) && value === subject) return 'former-member';
    if (MEMBER_NAME_KEYS.has(key) && value === memberName) return 'Former member';
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(item => {
      if (['orders', 'votes'].includes(key) && item === memberName) return 'Former member';
      return anonymizeMemberData(item, subject, memberName, key);
    });
  }
  if (!value || typeof value !== 'object') return value;

  const out = {};
  const isDeletedMemberRecord = value.n === memberName;
  for (const [childKey, childValue] of Object.entries(value)) {
    if (isDeletedMemberRecord && ['diet', 'allergies', 'foodPreferences'].includes(childKey)) continue;
    let nextKey = childKey;
    if (key === 'profiles' && childKey === memberName) continue;
    if (['alerts', 'chatReads'].includes(key) && childKey === 'u:' + memberName.toLowerCase()) continue;
    if (key === 'reviews' && childKey === memberName) nextKey = 'Former member';
    out[nextKey] = anonymizeMemberData(childValue, subject, memberName, childKey);
  }
  return out;
}
