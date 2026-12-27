const SUBJECT_KEYS = new Set(['senderId', 'userId', 'sub', 'hostSub']);
const MEMBER_NAME_KEYS = new Set([
  'n', 'by', 'owner', 'winner', 'assignee', 'reviewedBy', 'modifiedBy',
  'updatedBy', 'createdBy', 'closedBy', 'finalizedBy', 'deletedBy', 'hostName'
]);
const MEMBER_ARRAY_KEYS = new Set(['orders', 'votes']);
const MEMBER_MAP_KEYS = new Set(['profiles', 'reviews']);
const MEMBER_INDEX_KEYS = new Set(['alerts', 'chatReads']);
const cleanName = value => String(value ?? '').trim().replace(/\s+/g, ' ').slice(0, 24);

export function collectMemberNames(value) {
  const names = new Set();
  const add = candidate => { const name = cleanName(candidate); if (name.length >= 2) names.add(name); };
  const visit = (node, key = '', parent = '') => {
    if (typeof node === 'string') {
      if (MEMBER_NAME_KEYS.has(key) || MEMBER_ARRAY_KEYS.has(parent) || parent === 'reactions') add(node);
      return;
    }
    if (Array.isArray(node)) { for (const item of node) visit(item, '', parent === 'reactions' ? 'reactions' : key); return; }
    if (!node || typeof node !== 'object') return;
    if (MEMBER_MAP_KEYS.has(key)) for (const memberName of Object.keys(node)) add(memberName);
    if (MEMBER_INDEX_KEYS.has(key)) for (const indexKey of Object.keys(node)) if (indexKey.startsWith('u:')) add(indexKey.slice(2));
    if (key === 'members') for (const member of Object.values(node)) if (member?.name) add(member.name);
    for (const [childKey, child] of Object.entries(node)) visit(child, childKey, key);
  };
  visit(value);
  return [...names];
}

export function renameMemberReferences(value, oldName, newName) {
  const oldKey = 'u:' + oldName.toLowerCase(), newKey = 'u:' + newName.toLowerCase();
  const visit = (node, key = '', parent = '') => {
    if (typeof node === 'string') return (MEMBER_NAME_KEYS.has(key) || MEMBER_ARRAY_KEYS.has(parent) || parent === 'reactions') && node === oldName ? newName : node;
    if (Array.isArray(node)) return node.map(item => visit(item, '', parent === 'reactions' ? 'reactions' : key));
    if (!node || typeof node !== 'object') return node;
    const out = {};
    for (const [childKey, child] of Object.entries(node)) {
      let nextKey = childKey;
      if (MEMBER_MAP_KEYS.has(key) && childKey === oldName) nextKey = newName;
      if (MEMBER_INDEX_KEYS.has(key) && childKey === oldKey) nextKey = newKey;
      out[nextKey] = visit(child, childKey, key);
    }
    return out;
  };
  return visit(value);
}

export function anonymizeMemberData(value, subject, memberName, memberId = '', key = '') {
  if (typeof value === 'string') {
    if (SUBJECT_KEYS.has(key) && value === subject) return 'former-member';
    if (['memberId', 'hostMemberId'].includes(key) && memberId && value === memberId) return null;
    if (MEMBER_NAME_KEYS.has(key) && memberName && value === memberName) return 'Former member';
    return value;
  }
  if (Array.isArray(value)) return value.map(item => ['orders', 'votes'].includes(key) && memberName && item === memberName ? 'Former member' : anonymizeMemberData(item, subject, memberName, memberId, key));
  if (!value || typeof value !== 'object') return value;
  const out = {}, isDeletedMemberRecord = !!memberName && value.n === memberName;
  for (const [childKey, childValue] of Object.entries(value)) {
    if (isDeletedMemberRecord && ['diet', 'allergies', 'foodPreferences'].includes(childKey)) continue;
    let nextKey = childKey;
    if (key === 'profiles' && memberName && childKey === memberName) continue;
    if (['alerts', 'chatReads'].includes(key) && childKey === 'u:' + memberName.toLowerCase()) continue;
    if (key === 'reviews' && memberName && childKey === memberName) nextKey = 'Former member';
    out[nextKey] = anonymizeMemberData(childValue, subject, memberName, memberId, childKey);
  }
  return out;
}
