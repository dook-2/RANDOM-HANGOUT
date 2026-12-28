// Member removal uses a member name in ref. Event removal uses an event id and no ref.
export function isMemberRemovalRequest(body) {
  return body?.type === 'remove' && typeof body.ref === 'string' && body.ref.trim().length > 0;
}
