export async function reconcileDriveMedia(data, drive, config, connectionId) {
  if (!connectionId) throw new Error('Google Drive connection identity is missing.');
  const removedEventIds = new Set(), removedChatIds = new Set();
  const folders = new Map(), unknown = [];
  const addMedia = (item, kind, folderId) => {
    if (!item?.id || !item.drive) return;
    if (item.driveConnectionId && item.driveConnectionId !== connectionId) return;
    if (!item.driveConnectionId) { unknown.push({ id: item.id, kind }); return; }
    if (!folderId) return;
    if (!folders.has(folderId)) folders.set(folderId, { kind, ids: new Set() });
    folders.get(folderId).ids.add(item.id);
  };
  for (const event of data.events || []) {
    for (const item of event.photos || []) addMedia(item, 'event', config.folders?.[`Gallery:${event.id}`]);
    for (const item of event.files || []) addMedia(item, 'event', config.folders?.[`Files:${event.id}`]);
  }
  const chat = data.chat || [];
  for (const message of chat) if (!message.attachment?.unavailable) {
    addMedia(message.attachment, 'chat', config.folders?.chatMedia);
  }
  const scans = await Promise.all([...folders].map(async ([folderId, entry]) =>
    [await drive.listFolderFiles(folderId), entry]));
  for (const [files, entry] of scans) {
    if (!(files instanceof Map)) throw new Error('Google Drive returned an invalid media listing.');
    const missing = [];
    for (const id of entry.ids) {
      if (files.get(id) === true) (entry.kind === 'event' ? removedEventIds : removedChatIds).add(id);
      else if (!files.has(id)) missing.push(id);
    }
    const statuses = await Promise.all(missing.map(async id => ({ id, status: await drive.getMediaStatus(id) })));
    for (const { id, status } of statuses) if (status?.trashed === true || status?.found === false) {
      (entry.kind === 'event' ? removedEventIds : removedChatIds).add(id);
    }
  }
  // Unknown legacy ownership: 404 under the current account is not proof of deletion.
  const legacyStatuses = await Promise.all(unknown.map(async item => ({
    ...item, status: await drive.getMediaStatus(item.id)
  })));
  for (const { id, kind, status } of legacyStatuses) if (status?.trashed === true) {
    (kind === 'event' ? removedEventIds : removedChatIds).add(id);
  }
  if (removedEventIds.size) for (const event of data.events || []) {
    event.photos = (event.photos || []).filter(item => !removedEventIds.has(item.id));
    event.files = (event.files || []).filter(item => !removedEventIds.has(item.id));
  }
  if (removedChatIds.size) for (const message of chat) {
    if (message.attachment?.id && removedChatIds.has(message.attachment.id)) message.attachment.unavailable = true;
  }
  return { changed: !!(removedEventIds.size || removedChatIds.size), skippedConnectionChange: false,
    removedEventIds: [...removedEventIds], removedChatIds: [...removedChatIds] };
}
