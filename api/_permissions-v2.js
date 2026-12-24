export function requireHost(role) {
  if (role !== 'host') throw new Error('Only hosts can do that.');
}

export function requireOwner(ownerSub, actorSub) {
  if (!ownerSub || ownerSub !== actorSub) throw new Error('Only the group owner can transfer ownership.');
}

export function requireTransferConfirmation(value) {
  if (value !== 'TRANSFER') throw new Error('Explicit ownership-transfer confirmation is required.');
}

export function requireNonOwnerTarget(targetSub, ownerSub, actorSub) {
  if (!targetSub || targetSub === actorSub) throw new Error('Choose another group member.');
  if (targetSub === ownerSub) throw new Error('The group owner cannot be demoted or removed.');
}

export function requireOwnerMembership(ownerSub, members) {
  if (!ownerSub || !members.some(member => member.sub === ownerSub)) {
    throw new Error('This action would leave the group without its owner.');
  }
}
