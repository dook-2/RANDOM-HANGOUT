import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { reconcileDriveMedia } from '../api/_media-sync-v2.js';
const read = p => readFile(new URL(p, import.meta.url), 'utf8');

test('poll cards omit type chip but retain status and type behaviour',async()=>{
 const html=await read('../index-v2.html');
 assert.match(html,/esc\(state\)/);assert.doesNotMatch(html,/class="chip">\$\{esc\(p\.type\|\|'single'\)\}/);
 for(const type of ['single','multiple','yesno','date'])assert.ok(html.includes('value="'+type+'"'));
 assert.ok(html.includes("multiple=p.type==='multiple'"));
});
test('event and chat galleries share the existing viewer and support navigation, swipe and download',async()=>{
 const pages=await read('../pages.js'),ui=await read('../ui.js'),html=await read('../index-v2.html');
 assert.ok(pages.includes("openChatImageViewer(ids.map(id => ({ id, source: 'event' }))"));
 assert.ok(pages.includes("openChatImageViewer(ids.length?ids:[attachment.dataset.chatAttachment]"));
 for(const x of ['data-chat-viewer-prev','data-chat-viewer-next','data-chat-viewer-download'])assert.ok(pages.includes(x));
 assert.ok(pages.includes("document.addEventListener('pointerup'"));
 assert.ok(ui.includes('data-event-photo')&&html.includes('data-event-photo'));
});
test('Drive reconciliation removes confirmed missing/trashed files, preserves chat text',async()=>{
 const data={events:[{id:'e',photos:[
  {id:'live',drive:true,driveConnectionId:'A'},{id:'trash',drive:true,driveConnectionId:'A'},
  {id:'missing',drive:true,driveConnectionId:'A'},{id:'local',drive:false}
 ]}],chat:[{id:'m',text:'Keep this message',attachment:{id:'chat-gone',drive:true,driveConnectionId:'A'}}]};
 const drive={listFolderFiles:async()=>new Map([['live',false],['trash',true]]),getMediaStatus:async id=>({found:false,trashed:false})};
 const result=await reconcileDriveMedia(data,drive,{folders:{'Gallery:e':'folder-e',chatMedia:'folder-chat'}},'A');
 assert.deepEqual(new Set(result.removedEventIds),new Set(['trash','missing']));assert.deepEqual(result.removedChatIds,['chat-gone']);
 assert.deepEqual(data.events[0].photos.map(p=>p.id),['live','local']);assert.equal(data.chat[0].text,'Keep this message');assert.equal(data.chat[0].attachment.unavailable,true);
});
test('temporary Drive errors do not mutate or delete media',async()=>{
 const data={events:[{id:'e',photos:[{id:'p',drive:true,driveConnectionId:'A'}]}],chat:[{id:'m',text:'retain',attachment:{id:'c',drive:true,driveConnectionId:'A'}}]},before=structuredClone(data);
 await assert.rejects(reconcileDriveMedia(data,{listFolderFiles:async()=>{throw Error('Drive HTTP 503')},getMediaStatus:async()=>({found:false})},{folders:{'Gallery:e':'folder-e',chatMedia:'folder-chat'}},'A'),/503/);
 assert.deepEqual(data,before);
});
test('Drive reconnection establishes a new baseline without pruning',async()=>{
 const data={events:[{id:'e',photos:[{id:'old-photo',drive:true,driveConnectionId:'old'}]}],chat:[]};let calls=0;
 const result=await reconcileDriveMedia(data,{listFolderFiles:async()=>{calls++;return new Map()}},{folders:{'Gallery:e':'new-folder'}},'new');
 assert.equal(result.skippedConnectionChange,false);assert.equal(calls,0);assert.equal(data.events[0].photos.length,1);
});
test('Drive lookups are batched once per folder, not once per image',async()=>{
 const photos=Array.from({length:80},(_,i)=>({id:'p'+i,drive:true,driveConnectionId:'A'})),data={events:[{id:'e',photos}],chat:[]};let calls=0;
 await reconcileDriveMedia(data,{listFolderFiles:async()=>{calls++;return new Map(photos.map(p=>[p.id,false]))}},{folders:{'Gallery:e':'folder-e'}},'A');assert.equal(calls,1);
});

test('permission errors on a missing candidate preserve all records',async()=>{
 const data={mediaDriveConnection:'A',events:[{id:'e',photos:[{id:'private',drive:true}]}],chat:[]},before=structuredClone(data);
 const drive={listFolderFiles:async()=>new Map(),getMediaStatus:async()=>{throw Error('Google Drive permission denied (403)')}};
 await assert.rejects(reconcileDriveMedia(data,drive,{folders:{'Gallery:e':'folder-e'}},'A'),/403/);
 assert.deepEqual(data,before);
});

test('an existing non-trashed Drive file is not removed merely because it is absent from the folder listing',async()=>{
 const data={mediaDriveConnection:'A',events:[{id:'e',photos:[{id:'moved-file',drive:true}]}],chat:[]};
 const drive={listFolderFiles:async()=>new Map(),getMediaStatus:async()=>({found:true,trashed:false})};
 const result=await reconcileDriveMedia(data,drive,{folders:{'Gallery:e':'folder-e'}},'A');
 assert.deepEqual(result.removedEventIds,[]);
 assert.equal(data.events[0].photos.length,1);
});


test('Drive media sync is routed through the dedicated chat media API', async () => {
 const html=await read('../index-v2.html');
 assert.match(html,/CHAT_MEDIA_TYPES=new Set\(\['media_sync'/);
 assert.match(html,/const api=async body=>\{const r=await fetch\(CHAT_MEDIA_TYPES\.has\(body\.type\)\?'\/api\/chat-media-v2':'\/api\/app-v2'/);
 assert.match(html,/if\(!r\.ok\)\{const error=new Error\(d\.error\|\|'Media request failed\.'\);error\.status=r\.status;throw error\}/);
});

test('deleting any event, including a cloned event, returns to the group dashboard only after server success', async () => {
 const html=await read('../index-v2.html');
 assert.match(html,/request\(\{type:'remove',id\}\)\.then\(ok=>\{if\(ok\)\{activeEvent=null;section='overview';groupPage='dashboard';render\(\)\}\}\)/);
 assert.match(html,/if\(payload\.type!=='remove'\)render\(\)/);
});

test('event deletion result survives the UI request wrapper and gallery supports legacy photo records and retry', async () => {
 const ui=await read('../ui.js'),html=await read('../index-v2.html');
 assert.match(ui,/const result = await oldRequest\(payload\);[\s\S]*?return result;/);
 assert.match(html,/const photosOf=e=>\(e\.photos\|\|\[\]\)\.filter\(p=>p&&p\.id&&\(!p\.kind\|\|p\.kind==='Photo'\)\)/);
 assert.match(html,/data-gallery-retry/);
 assert.match(html,/const host=!!data\.host \|\| !!e\.canManage \|\| !!e\.isEventHost/);
});

test('event photo loading falls back to the established image endpoint when chunk reads fail', async () => {
 const html=await read('../index-v2.html');
 assert.match(html,/catch\(chunkError\)[\s\S]*?if\(kind!=='Photo'\|\|\[401,403,409,410\]\.includes\(chunkError\.status\)\)throw chunkError;[\s\S]*?api\(\{type:'img',ref:id\}\)/);
});

test('reconnecting another Drive account, uploading media, then syncing preserves previous-account and unknown records', async () => {
 const data={events:[{id:'e',photos:[
  {id:'old-photo',drive:true,driveConnectionId:'A',driveAccountSub:'google-A'},
  {id:'legacy-photo',drive:true},
  {id:'new-photo',drive:true,driveConnectionId:'B',driveAccountSub:'google-B'}
 ],files:[]}],chat:[
  {id:'old-message',text:'Keep old attachment',attachment:{id:'old-chat',drive:true,driveConnectionId:'A',driveAccountSub:'google-A'}},
  {id:'new-message',text:'New upload',attachment:{id:'new-chat',drive:true,driveConnectionId:'B',driveAccountSub:'google-B'}}
 ]};
 const calls=[];
 const drive={
  listFolderFiles:async folder=>{calls.push(['list',folder]);return new Map([['new-photo',false],['new-chat',false]])},
  getMediaStatus:async id=>{calls.push(['status',id]);return {found:false,trashed:false,notFound:true}}
 };
 const result=await reconcileDriveMedia(data,drive,{folders:{'Gallery:e':'new-gallery','Files:e':'new-files',chatMedia:'new-chat-folder'}},'B');
 assert.deepEqual(result.removedEventIds,[]);assert.deepEqual(result.removedChatIds,[]);
 assert.deepEqual(data.events[0].photos.map(x=>x.id),['old-photo','legacy-photo','new-photo']);
 assert.equal(data.chat[0].attachment.unavailable,undefined);assert.equal(data.chat[0].text,'Keep old attachment');
 assert.ok(calls.every(([kind,id])=>kind!=='status'||!['old-photo','old-chat'].includes(id)));
});
test('unknown Drive ownership survives not-found and is removed only when explicitly trashed', async () => {
 const data={events:[{id:'e',photos:[{id:'legacy-missing',drive:true},{id:'legacy-trash',drive:true}]}],chat:[]};
 const result=await reconcileDriveMedia(data,{listFolderFiles:async()=>new Map(),getMediaStatus:async id=>
  id==='legacy-trash'?{found:true,trashed:true}:{found:false,trashed:false,notFound:true}
 },{folders:{'Gallery:e':'gallery'}},'new-connection');
 assert.deepEqual(result.removedEventIds,['legacy-trash']);
 assert.deepEqual(data.events[0].photos.map(x=>x.id),['legacy-missing']);
});
test('Drive account and connection ownership are saved on OAuth connection and media uploads', async () => {
 const api=await read('../api/chat-media-v2.js'),auth=await read('../api/auth-v2.js');
 assert.match(api,/driveAccountSub: config\.driveAccountSub \|\| null/);
 assert.match(api,/drive_connection_id text/);
 assert.match(api,/stage\.drive_connection_id !== config\.driveConnectionId/);
 assert.match(auth,/driveAccountSub: identity\.sub/);assert.match(auth,/driveConnectionId: randomUUID\(\)/);
});


test('Drive image reads validate account ownership but do not require the file to remain in its original folder', async () => {
 const api=await read('../api/chat-media-v2.js');
 assert.match(api,/media\.driveAccountSub && config\.driveAccountSub && media\.driveAccountSub !== config\.driveAccountSub/);
 assert.match(api,/const helper = await useDrive\(\), status = await helper\.getMediaStatus\(ref\)/);
 assert.match(api,/const meta = await helper\.verifyChatUpload\(ref\)/);
 assert.doesNotMatch(api,/const helper = await useDrive\(\), meta = await helper\.verifyEventUpload\(ref, event, kind\)/);
});

test('chat image reads reject cross-account media and verify the current Drive file before streaming', async () => {
 const api=await read('../api/chat-media-v2.js');
 assert.match(api,/attachment\.driveAccountSub && config\.driveAccountSub && attachment\.driveAccountSub !== config\.driveAccountSub/);
 assert.match(api,/const meta = await helper\.verifyChatUpload\(b\.ref\)/);
 assert.match(api,/const range = await helper\.rawRange\(b\.ref, offset, end\)/);
});

test('image loader preserves authorization errors and decodes image bytes before rendering thumbnails', async () => {
 const html=await read('../index-v2.html');
 assert.match(html,/\[401,403,409,410\]\.includes\(chunkError\.status\)/);
 assert.match(html,/await image\.decode\(\)/);
 assert.match(html,/error\.status=r\.status/);
});
