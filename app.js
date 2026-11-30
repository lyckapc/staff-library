/* file:// で開けるよう、通信・モジュール読込を使用しません。 */
const folderSeparator=' / ';
const philosophyFolder='PHILOSOPHY';
const careerFolder=philosophyFolder+folderSeparator+'キャリアパス';
const folders=[...new Set(documents.flatMap(doc=>{
 const parts=doc.group.split(folderSeparator);
 return parts.map((_,index)=>parts.slice(0,index+1).join(folderSeparator));
}))].sort((a,b)=>a.localeCompare(b,'ja'));
const inFolder=(doc,folder)=>!folder||doc.group===folder||doc.group.startsWith(folder+' / ');
const folderLabel=folder=>folder.startsWith(philosophyFolder+folderSeparator)
 ? folder.slice(philosophyFolder.length+folderSeparator.length)
 : folder;
let selected=null,query='',philosophyOpen=false;
const el=id=>document.getElementById(id);
const normalize=value=>value.normalize('NFKC').toLocaleLowerCase('ja');
function appendPhilosophyTabs(navigation,rootRow,restoreFocus){
 const trigger=document.createElement('button');
 trigger.type='button';
 trigger.textContent='PHILOSOPHY';
 trigger.setAttribute('aria-expanded',String(philosophyOpen));
 trigger.onclick=()=>{
  philosophyOpen=!philosophyOpen;
  selected=null;
  render('philosophy-toggle');
 };
 rootRow.append(trigger);
 if(restoreFocus==='philosophy-toggle')trigger.focus();
 if(!philosophyOpen)return;

 const row=document.createElement('div');
 row.className='folder-row folder-row-nested';
 row.setAttribute('role','group');
 row.setAttribute('aria-label','PHILOSOPHYのタブ');
 const philosophy=document.createElement('a');
 philosophy.className='button philosophy-tab';
 philosophy.textContent='PHILOSOPHY';
 philosophy.href='https://lyckapc.github.io/salon-philosophy/';
 philosophy.target='_blank';
 philosophy.rel='noopener';
 const career=document.createElement('button');
 career.type='button';
 career.textContent=folderLabel(careerFolder);
 career.setAttribute('aria-pressed',String(Boolean(selected&&(selected===careerFolder||selected.startsWith(careerFolder+folderSeparator)))));
 career.onclick=()=>{selected=careerFolder;render(careerFolder)};
 row.append(philosophy,career);
 const education=documents.find(doc=>doc.id==='education-philosophy');
 if(education){
  const link=document.createElement('a');
  link.className='button philosophy-tab';
  link.textContent=education.title;
  link.href='#document/'+education.id;
  row.append(link);
 }
 navigation.append(row);
 if(restoreFocus===careerFolder)career.focus();
}
function renderFolders(restoreFocus){
 const navigation=el('categories');
 navigation.replaceChildren();
 const selectedParts=selected?selected.split(folderSeparator):[];
 const levels=['',...selectedParts.map((_,index)=>selectedParts.slice(0,index+1).join(folderSeparator))];
 for(const parent of levels){
  if(parent===philosophyFolder)continue;
  const folderDepth=parent?parent.split(folderSeparator).length+1:1;
  const children=folders.filter(folder=>folder.split(folderSeparator).length===folderDepth&&(!parent||folder.startsWith(parent+folderSeparator)));
  if(parent==='ルール'){
   const ruleTabs=['ルール / 社員規則','ルール / 入客・モデルルール','ルール / 割引ルール'];
   const priority=folder=>(ruleTabs.indexOf(folder)+1)||ruleTabs.length+1;
   children.sort((a,b)=>priority(a)-priority(b));
  }
  if(parent&&!children.length)continue;
  const row=document.createElement('div');
  row.className=parent?'folder-row folder-row-nested':'folder-row';
  row.setAttribute('role','group');
  row.setAttribute('aria-label',parent?folderLabel(parent)+'のフォルダー':'資料の分類');
  navigation.append(row);
  const rowFolders=parent?children:['',...children.filter(folder=>folder!==philosophyFolder)];
  for(const folder of rowFolders){
   const button=document.createElement('button');
   button.type='button';
   button.textContent=folderLabel(folder).split(folderSeparator).at(-1)||'すべて';
   button.setAttribute('aria-pressed',String(folder?selected===folder||selected?.startsWith(folder+folderSeparator):selected===folder));
   const count=document.createElement('small');
   count.textContent=documents.filter(doc=>inFolder(doc,folder)).length;
   button.append(count);
   button.onclick=()=>{
    if(!parent)philosophyOpen=false;
    selected=selected===folder?(parent===careerFolder?careerFolder:null):folder;
    render(folder);
   };
   row.append(button);
   if(restoreFocus===folder)button.focus();
  }
  if(!parent)appendPhilosophyTabs(navigation,row,restoreFocus);
 }
}
function render(restoreFocus=null){
 renderFolders(restoreFocus);
 const words=normalize(query).split(/\s+/).filter(Boolean);
 const showResults=selected!==null||words.length>0;
 el('total').textContent=`収録資料 ${documents.length}件`;
 el('result-head').hidden=!showResults;
 el('results').hidden=!showResults;
 el('results').replaceChildren();
 if(!showResults)return;
 const filtered=documents.filter(d=>{
  if(!inFolder(d,selected))return false;
  const searchable=normalize([d.title,...d.sections.flatMap(section=>[section.title,...section.lines])].join(' '));
  return words.every(word=>searchable.includes(word));
 });
 el('current-category').textContent=selected?folderLabel(selected):'すべての資料';el('count').textContent=`${filtered.length}件${query?'（検索結果）':''}`;
 if(!filtered.length){const box=document.createElement('div');box.className='empty';const heading=document.createElement('p');heading.textContent=query?'該当する資料がありません':'資料はまだ登録されていません';const note=document.createElement('p');note.textContent=query?'別のキーワードや分類でお探しください。':'資料を追加すると、ここに表示されます。';box.append(heading,note);el('results').append(box)}
 const results=el('results');
 const showCareerImages=selected===careerFolder||selected?.startsWith(careerFolder+folderSeparator);
 let previousGroup;
 filtered.sort((a,b)=>a.group.localeCompare(b.group,'ja')||a.title.localeCompare(b.title,'ja'));
 for(const doc of filtered){
  if(doc.group!==previousGroup){
   const heading=document.createElement('h4');
   heading.className='folder-heading';
   heading.textContent=folderLabel(doc.group);
   results.append(heading);
   previousGroup=doc.group;
  }
  const article=document.createElement('article');
  article.className='document';
  const content=document.createElement('div');
  const label=document.createElement('p');
  label.textContent=folderLabel(doc.group);
  const title=document.createElement('h4');
  title.textContent=doc.title;
  const note=document.createElement('p');
  note.textContent=doc.description;
  content.append(label,title,note);
  const link=document.createElement('a');
  link.href='#document/'+doc.id;
  link.textContent='資料を開く →';
  link.setAttribute('aria-label',doc.title+'を開く');
  article.append(content,link);
  results.append(article);
  if(showCareerImages&&doc.imageUrl){
   const image=document.createElement('img');
   image.className='document-image';
   image.src=doc.imageUrl;
   image.alt=doc.title;
   results.append(image);
  }
 }
}
function clearVideoPreview() {
 const video = el('video-view');
 if (!video.hasAttribute('src')) return;
 video.removeAttribute('src');
 video.load();
 video.hidden = true;
}
function setDocumentPreview(doc) {
 const source = doc.videoUrl ?? doc.imageUrl ?? doc.html ?? doc.pdf;
 const link = el('pdf-link');
 const preview = el('pdf-view');
 link.href = source;
 const image = el('image-view');
 preview.hidden = Boolean(doc.videoUrl || doc.imageUrl);
 image.hidden = !doc.imageUrl;
 image.removeAttribute('src');
 if (doc.videoUrl) {
  const video = el('video-view');
  video.src = source;
  video.hidden = false;
  link.textContent = '動画を別画面で開く';
  preview.removeAttribute('src');
  return;
 }
 clearVideoPreview();
 if (doc.imageUrl) {
  image.alt = doc.title;
  image.src = source;
  link.textContent = '画像を別画面で開く';
  preview.removeAttribute('src');
  return;
 }
 link.textContent = doc.html ? '資料を別画面で開く' : 'PDFを別画面で開く';
 preview.title = doc.html ? doc.title : '資料のPDFプレビュー';
 preview.src = source;
}
function route(){const id=location.hash.startsWith('#document/')?location.hash.slice(10):'';const doc=documents.find(d=>d.id===id);el('detail').hidden=!doc;document.querySelector('.intro').hidden=!!doc;document.querySelector('.library').hidden=!!doc;if(!doc){clearVideoPreview();el('image-view').removeAttribute('src');el('image-view').hidden=true;el('pdf-view').removeAttribute('src');render();return}el('document-title').textContent=doc.title;el('document-category').textContent=folderLabel(doc.group);el('document-note').textContent=doc.description;setDocumentPreview(doc);el('transcript').hidden=!doc.sections.length;el('transcript').open=false;el('document-body').replaceChildren();doc.sections.forEach(s=>{const section=document.createElement('section');const h=document.createElement('h3');h.textContent=s.title;section.append(h);s.lines.forEach(line=>{const p=document.createElement('p');p.textContent=line;section.append(p)});el('document-body').append(section)});el('document-title').focus();window.scrollTo(0,0)}
el('search-form').onsubmit=event=>{event.preventDefault();query=el('search').value.trim();render()};el('search').oninput=()=>{query=el('search').value.trim();render()};el('back').onclick=()=>{location.hash='';};window.addEventListener('hashchange',route);route();
