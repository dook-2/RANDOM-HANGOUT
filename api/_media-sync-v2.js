export async function reconcileDriveMedia(data, drive, config, connectionId) {
  if (!data.mediaDriveConnection || data.mediaDriveConnection !== connectionId) {
    data.mediaDriveConnection = connectionId;
    return { changed: true, skippedConnectionChange: true, removedEventIds: [], removedChatIds: [] };
  }
  const folders = new Map();
  for (const event of data.events || []) {
    const photos = (event.photos || []).filter(p => p?.id && p.drive);
    const folderId = photos.length && config.folders?.[`Gallery:${event.id}`];
    if (folderId) folders.set(folderId,{kind:'event',ids:new Set(photos.map(p=>p.id))});
  }
  const chat = data.chat || [];
  const attachments = chat.filter(m=>m.attachment?.id&&m.attachment.drive&&!m.attachment.unavailable);
  if (attachments.length && config.folders?.chatMedia) folders.set(config.folders.chatMedia,{kind:'chat',ids:new Set(attachments.map(m=>m.attachment.id))});
  // All folder scans must succeed before any record is mutated.
  const scans=await Promise.all([...folders].map(async([folderId,entry])=>[await drive.listFolderFiles(folderId),entry]));
  const removedEventIds=new Set(),removedChatIds=new Set(),missing=[];
  for(const [files,entry] of scans){
    if(!(files instanceof Map))throw new Error('Google Drive returned an invalid media listing.');
    for(const id of entry.ids){
      if(files.get(id)===true)(entry.kind==='event'?removedEventIds:removedChatIds).add(id);
      else if(!files.has(id))missing.push({id,kind:entry.kind});
    }
  }
  const confirmed=await Promise.all(missing.map(async item=>({...item,status:await drive.getMediaStatus(item.id)})));
  for(const item of confirmed)if(!item.status.found||item.status.trashed)(item.kind==='event'?removedEventIds:removedChatIds).add(item.id);
  if(removedEventIds.size)for(const event of data.events||[])event.photos=(event.photos||[]).filter(p=>!removedEventIds.has(p.id));
  if(removedChatIds.size)for(const message of chat)if(message.attachment?.id&&removedChatIds.has(message.attachment.id))message.attachment.unavailable=true;
  return {changed:!!(removedEventIds.size||removedChatIds.size),skippedConnectionChange:false,removedEventIds:[...removedEventIds],removedChatIds:[...removedChatIds]};
}
