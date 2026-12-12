const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = () => new Date().toLocaleDateString('en-CA');
const money = v => Number(v || 0).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const idb = () => new Promise((resolve,reject) => {
  const req = indexedDB.open('asbatipro-offline-v1',2);
  req.onupgradeneeded = () => {
    const db = req.result;
    if(!db.objectStoreNames.contains('reports')) db.createObjectStore('reports',{keyPath:'id'});
    if(!db.objectStoreNames.contains('clock')) db.createObjectStore('clock',{keyPath:'id'});
    if(!db.objectStoreNames.contains('plans')) db.createObjectStore('plans',{keyPath:'id'});
  };
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
async function storeItem(store,item) {
  const d=await idb();
  await new Promise((resolve,reject)=>{const tx=d.transaction(store,'readwrite');tx.objectStore(store).put(item);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
  d.close();
}
async function getItems(store) {
  const d=await idb();
  const rows=await new Promise((resolve,reject)=>{const tx=d.transaction(store,'readonly');const q=tx.objectStore(store).getAll();q.onsuccess=()=>resolve(q.result||[]);q.onerror=()=>reject(q.error);});
  d.close();return rows;
}
async function removeItem(store,id) {
  const d=await idb();
  await new Promise((resolve,reject)=>{const tx=d.transaction(store,'readwrite');tx.objectStore(store).delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
  d.close();
}
async function updatePendingCounter(){try{const n=(await getItems('reports')).length+(await getItems('clock')).length;document.querySelectorAll('[data-offline-count]').forEach(x=>x.textContent=String(n));}catch(_){}}
const openClockKey='asbatipro_open_clock';
function getOpenClock(){try{return JSON.parse(localStorage.getItem(openClockKey)||'null');}catch{return null;}}
function setOpenClock(value){if(value)localStorage.setItem(openClockKey,JSON.stringify(value));else localStorage.removeItem(openClockKey);}
async function cachePlan(siteId,doc,blob){await storeItem('plans',{id:doc.id,site_id:siteId,file_name:doc.file_name,category:doc.category,blob,cached_at:new Date().toISOString()});}
async function getPlans(siteId){return (await getItems('plans')).filter(x=>x.site_id===siteId);}
async function queueReport(payload) {
  const id=crypto.randomUUID();
  await storeItem('reports',{id,created_at:new Date().toISOString(),payload});
  await updatePendingCounter();return id;
}
async function queueClockIn(siteId) {
  const id=crypto.randomUUID(),clock_in=new Date().toISOString(),work_date=new Date().toLocaleDateString('en-CA');
  await storeItem('clock',{id,action:'in',client_request_id:id,site_id:siteId,clock_in,work_date,created_at:clock_in});
  setOpenClock({mode:'queued',client_request_id:id,site_id:siteId,clock_in});
  await updatePendingCounter();return id;
}
async function queueClockOut() {
  const open=getOpenClock();if(!open)return;
  await storeItem('clock',{id:crypto.randomUUID(),action:'out',client_request_id:open.client_request_id||null,time_entry_id:open.id||null,clock_out:new Date().toISOString(),created_at:new Date().toISOString()});
  setOpenClock(null);await updatePendingCounter();
}
async function syncOffline(db,user) {
  if(!db||!user||!navigator.onLine||!window.indexedDB)return;
  const reportRows=(await getItems('reports')).sort((a,b)=>a.created_at.localeCompare(b.created_at));
  for(const item of reportRows){
    const p=item.payload;
    try{
      const a=await db.from('attendance').upsert({employee_id:user.id,site_id:p.site,work_date:p.date,status:p.attendance,delay_minutes:p.delay_minutes||0,delay_reason:p.delay_reason||null},{onConflict:'employee_id,work_date'}).select('id').single();
      if(a.error)throw a.error;
      let reportId=null;
      const existing=await db.from('daily_reports').select('id').eq('offline_client_id',item.id).maybeSingle();
      if(existing.error)throw existing.error;
      if(existing.data)reportId=existing.data.id;
      else{
        const r=await db.from('daily_reports').insert({offline_client_id:item.id,employee_id:user.id,site_id:p.site,attendance_id:a.data.id,work_date:p.date,building:p.building||null,unit_number:p.unit_number||null,comment:p.comment||null}).select('id').single();
        if(r.error)throw r.error;reportId=r.data.id;
      }
      for(const t of p.tasks||[]){
        const found=await db.from('report_tasks').select('id').eq('offline_client_id',t.offline_client_id).maybeSingle();
        if(found.error)throw found.error;
        if(!found.data){const ins=await db.from('report_tasks').insert({...t,report_id:reportId});if(ins.error)throw ins.error;}
      }
      for(const m of p.files||[]){
        const found=await db.from('report_photos').select('id').eq('offline_client_id',m.offline_client_id).maybeSingle();
        if(found.error)throw found.error;
        if(found.data)continue;
        const path=user.id+'/'+reportId+'/'+m.offline_client_id+'-'+String(m.file.name||'media').replace(/[^\w.-]/g,'_');
        const up=await db.storage.from('chantier-photos').upload(path,m.file,{contentType:m.file.type||'application/octet-stream',upsert:true});
        if(up.error)throw up.error;
        const ins=await db.from('report_photos').insert({offline_client_id:m.offline_client_id,report_id:reportId,employee_id:user.id,storage_path:path,file_name:m.file.name||'Pièce jointe',media_type:(m.file.type||'').startsWith('video/')?'video':'photo',phase:m.phase||'pendant'});
        if(ins.error)throw ins.error;
      }
      await removeItem('reports',item.id);
    }catch(err){console.warn('Synchronisation rapport hors ligne:',err);break;}
  }
  const clockRows=(await getItems('clock')).sort((a,b)=>a.created_at.localeCompare(b.created_at));
  for(const item of clockRows){
    try{
      if(item.action==='in'){
        const found=await db.from('time_entries').select('id').eq('client_request_id',item.client_request_id).maybeSingle();
        if(found.error)throw found.error;
        if(!found.data){
          const ins=await db.from('time_entries').insert({client_request_id:item.client_request_id,employee_id:user.id,site_id:item.site_id,clock_in:item.clock_in,work_date:item.work_date||item.clock_in.slice(0,10),status:'À valider'}).select('id').single();
          if(ins.error)throw ins.error;
        }
      }else{
        let q=db.from('time_entries').update({clock_out:item.clock_out,status:'À valider',updated_at:new Date().toISOString()});
        q=item.client_request_id?q.eq('client_request_id',item.client_request_id):q.eq('id',item.time_entry_id);
        const result=await q; if(result.error)throw result.error;
      }
      await removeItem('clock',item.id);
    }catch(err){console.warn('Synchronisation pointage hors ligne:',err);break;}
  }
  const pending=(await getItems('reports')).length+(await getItems('clock')).length;
  document.querySelectorAll('[data-offline-count]').forEach(x=>x.textContent=String(pending));
  if(!pending)document.querySelectorAll('[data-offline-state]').forEach(x=>x.textContent='Toutes les données sont synchronisées.');
  if(typeof window.ASBatiProReloadClock==='function')window.ASBatiProReloadClock();
}
function offlineBadge(){
  return '<div class="notice" style="margin:12px 0"><b>Mode chantier sans Internet</b><div data-offline-state>'+(navigator.onLine?'Connexion disponible. Les envois en attente seront synchronisés.':'Hors connexion : les rapports et pointages sont conservés sur ce téléphone.')+'</div><small>Éléments en attente : <b data-offline-count>0</b></small></div>';
}
function calculatorHtml(){
  return '<section class="panel"><h3>🧮 Calculateur de matériaux</h3><p class="muted">Additionne les longueurs de tubes et ajoute une marge de coupe.</p><form data-material-calc><label>Chantier<select name="site_id"><option value="">Sans chantier</option></select></label><label>Type de matériau<select name="kind"><option>Multicouche</option><option>Cuivre</option><option>PER</option><option>PVC</option><option>Acier</option><option>Gaine VMC</option></select></label><div class="inline-form"><label>Longueur 1 (m)<input name="l1" type="number" min="0" step="0.01"></label><label>Longueur 2 (m)<input name="l2" type="number" min="0" step="0.01"></label></div><div class="inline-form"><label>Longueur 3 (m)<input name="l3" type="number" min="0" step="0.01"></label><label>Longueur 4 (m)<input name="l4" type="number" min="0" step="0.01"></label></div><div class="inline-form"><label>Longueur 5 (m)<input name="l5" type="number" min="0" step="0.01"></label><label>Marge de coupe (%)<input name="waste" type="number" min="0" max="30" step="0.5" value="10"></label></div><button class="primary" type="submit">Calculer et enregistrer</button><output data-calc-result class="trade-result"></output></form></section>';
}
export function mountFeaturePanels({main,db,user,profile,sites=[],reloadClock,sendPushNotification}){
  if(!main||!db||!user||main.querySelector('#asbatipro-extra-features'))return;
  window.ASBatiProOffline={queueReport,getItems,getOpenClock,setOpenClock,queueClockIn,queueClockOut,cachePlan,getPlans};
  const featureStyle=document.createElement('style');featureStyle.textContent='.feature-block{border-top:1px solid var(--border,#dbe2ea);padding-top:18px;margin-top:22px}.feature-block h3{margin:0 0 12px}.feature-block .report-row{margin:8px 0}.feature-block textarea{min-height:72px}.feature-block [data-issue-reply]{display:block;width:100%;margin:8px 0}.feature-block [data-issue-status]{margin:8px 0}.feature-block output{display:block;margin-top:10px;font-weight:700}.feature-block small.muted{display:block;margin-top:8px}';main.append(featureStyle);
  window.ASBatiProReloadClock=reloadClock;
  const admin=profile?.role==='admin';
  const panel=document.createElement('section');panel.className='panel';panel.id='asbatipro-extra-features';
  if(admin){
    panel.innerHTML='<h2>🧩 Modules complémentaires AS BatiPro</h2><p class="muted">Gestion des compétences, incidents, matériel, carburant, heures, archives et SAV.</p>'+offlineBadge()+
    '<div class="feature-block"><h3>👷 Carnet de compétences</h3><form data-skills-form><label>Salarié<select name="employee_id" required></select></label><label>Compétence<input name="skill_name" required placeholder="Ex. Pose multicouche"></label><div class="inline-form"><label>Niveau<select name="skill_level"><option>À évaluer</option><option>Débutant</option><option>À encadrer</option><option>Autonome</option><option>Confirmé</option><option>Expert</option></select></label><label>Formation / diplôme<input name="training_name"></label></div><div class="inline-form"><label>Qualification<input name="qualification_name"></label><label>Expiration<input name="expires_on" type="date"></label></div><label>Commentaire<textarea name="notes"></textarea></label><button class="primary">Enregistrer la compétence</button></form><div data-skills-list>Chargement…</div></div>'+
    '<div class="feature-block"><h3>⚠️ Déclarations de problèmes</h3><div data-issues-list>Chargement…</div></div>'+
    '<div class="feature-block"><h3>🧰 Remise et restitution du matériel</h3><form data-tool-movement><label>Outil<select name="tool_id" required></select></label><label>Salarié<select name="employee_id" required></select></label><div class="inline-form"><label>Mouvement<select name="movement_type"><option>Remise</option><option>Retour</option><option>Perdu</option><option>Endommagé</option></select></label><label>Quantité<input name="quantity" type="number" min="1" value="1" required></label></div><label>État / commentaire<input name="notes"></label><button class="primary">Enregistrer le mouvement</button></form><div data-tool-history>Chargement…</div></div>'+
    '<div class="feature-block"><h3>⛽ Suivi des carburants</h3><form data-fuel-form><label>Salarié<select name="employee_id" required></select></label><label>Véhicule / immatriculation<input name="vehicle" required></label><div class="inline-form"><label>Date<input name="fuel_date" type="date" value="'+today()+'" required></label><label>Chantier<select name="site_id"><option value="">Non affecté</option></select></label></div><div class="inline-form"><label>Litres<input name="litres" type="number" min="0.01" step="0.01" required></label><label>Montant (€)<input name="amount" type="number" min="0" step="0.01" required></label></div><div class="inline-form"><label>Compteur km<input name="odometer_km" type="number" min="0"></label><label>Station<input name="station"></label></div><label>Note<input name="note"></label><button class="primary">Enregistrer le plein</button></form><div data-fuel-list>Chargement…</div></div>'+
    '<div class="feature-block"><h3>⏱️ Retards et heures supplémentaires</h3><label>Durée hebdomadaire prévue (heures)<input data-weekly-target type="number" min="1" max="60" value="35"></label><div data-time-summary>Chargement…</div></div>'+
    '<div class="feature-block"><h3>🗃️ Archives des chantiers</h3><div data-site-archive>Chargement…</div></div>'+
    '<div class="feature-block"><h3>🔧 Interventions SAV</h3><form data-sav-form><label>Client<input name="client_name" required></label><div class="inline-form"><label>Téléphone<input name="client_phone"></label><label>Priorité<select name="priority"><option>Basse</option><option selected>Normale</option><option>Urgente</option></select></label></div><label>Chantier<select name="site_id"><option value="">Sans chantier</option></select></label><label>Description<input name="description" required></label><div class="inline-form"><label>Salarié<select name="assigned_to"><option value="">Non attribué</option></select></label><label>Date prévue<input name="scheduled_at" type="datetime-local"></label></div><button class="primary">Créer cette intervention</button></form><div data-sav-list>Chargement…</div></div>'+
    '<div class="feature-block"><h3>📄 Export PDF des rapports</h3><div class="inline-form"><label>Rapport<select data-pdf-report></select></label><button type="button" class="secondary" data-pdf-export>Préparer le PDF</button></div><small class="muted">Le bouton ouvre une version imprimable : choisis « Enregistrer au format PDF » dans la fenêtre d’impression.</small></div>'+calculatorHtml();
  }else{
    panel.innerHTML='<h2>🧩 Outils complémentaires</h2><p class="muted">Tes informations professionnelles et tes outils de chantier.</p>'+offlineBadge()+
    '<div class="feature-block"><h3>⚠️ Signaler un problème</h3><form data-issue-form><label>Chantier<select name="site_id" required><option value="">Choisir un chantier</option></select></label><label>Catégorie<select name="category"><option>Fuite</option><option>Problème technique</option><option>Matériel manquant</option><option>Erreur sur plan</option><option>Chantier bloqué</option><option>Accès impossible</option><option>Retard</option><option>Autre</option></select></label><label>Titre<input name="title" required maxlength="120"></label><label>Description<textarea name="description" required></textarea></label><label>Photo du problème (facultatif)<input name="photo" type="file" accept="image/*"></label><button class="primary">Envoyer le signalement</button><div data-issue-notice></div></form><div data-my-issues>Mes signalements</div></div>'+
    '<div class="feature-block"><h3>🧰 Mon matériel confié</h3><div data-my-tools>Chargement…</div><form data-my-tool-movement><label>Outil<select name="tool_id" required></select></label><label>Déclaration<select name="movement_type"><option>Perdu</option><option>Endommagé</option><option>Retour</option></select></label><label>Quantité<input name="quantity" type="number" min="1" value="1" required></label><label>Explication<textarea name="notes"></textarea></label><button class="primary">Déclarer</button><div data-my-tool-notice></div></form></div>'+
    '<div class="feature-block"><h3>👷 Mon carnet de compétences</h3><div data-my-skills>Chargement…</div></div>'+
    '<div class="feature-block"><h3>⛽ Déclarer un plein</h3><form data-fuel-form><label>Véhicule / immatriculation<input name="vehicle" required></label><div class="inline-form"><label>Date<input name="fuel_date" type="date" value="'+today()+'" required></label><label>Chantier<select name="site_id"><option value="">Non affecté</option></select></label></div><div class="inline-form"><label>Litres<input name="litres" type="number" min="0.01" step="0.01" required></label><label>Montant (€)<input name="amount" type="number" min="0" step="0.01" required></label></div><label>Compteur km<input name="odometer_km" type="number" min="0"></label><label>Station<input name="station"></label><button class="primary">Envoyer le plein</button><div data-fuel-notice></div></form></div>'+calculatorHtml();
  }
  main.append(panel);
  const q=(s)=>panel.querySelector(s);
  const fillSites=(select,includeBlank=true)=>{if(!select)return;select.innerHTML=(includeBlank?'<option value="">Sans chantier</option>':'')+sites.map(s=>'<option value="'+s.id+'">'+esc(s.name)+' · '+esc(s.city||'')+'</option>').join('');};
  panel.querySelectorAll('[name="site_id"]').forEach(s=>fillSites(s,true));
  async function loadEmployees(){
    const r=await db.from('profiles').select('id,full_name,active').eq('role','employee').order('full_name');
    if(r.error)throw r.error;return r.data||[];
  }
  async function loadSkills(){
    const r=await db.from('employee_skills').select('*,profiles!employee_skills_employee_id_fkey(full_name)').order('skill_name');
    if(r.error){const b=q('[data-skills-list]')||q('[data-my-skills]');if(b)b.textContent=r.error.message;return;}
    const rows=r.data||[],box=q('[data-skills-list]')||q('[data-my-skills]');
    if(box)box.innerHTML=rows.length?rows.map(x=>'<article class="report-row"><div><b>'+esc(x.profiles?.full_name||'')+' · '+esc(x.skill_name)+'</b><small>'+esc(x.skill_level)+' · '+esc(x.training_name||x.qualification_name||'')+'</small><small>'+esc(x.notes||'')+(x.expires_on?' · Expire le '+esc(x.expires_on):'')+'</small></div></article>').join(''):'Aucune compétence enregistrée.';
  }
  async function loadIssues(){
    const r=await db.from('site_issues').select('*,profiles(full_name),sites(name)').order('created_at',{ascending:false}).limit(100);
    const box=q('[data-issues-list]')||q('[data-my-issues]');if(!box)return;
    if(r.error){box.textContent=r.error.message;return;}
    box.innerHTML=(r.data||[]).length?r.data.map(x=>'<article class="report-row"><div><b>'+esc(x.title)+'</b><small>'+esc(x.profiles?.full_name||'Moi')+' · '+esc(x.sites?.name||'')+' · '+esc(x.category)+' · '+new Date(x.created_at).toLocaleString('fr-FR')+'</small><p>'+esc(x.description)+'</p>'+(x.photo_path?'<button type="button" class="secondary" data-issue-photo="'+x.id+'">Voir la photo</button>':'')+(x.admin_reply?'<small>Réponse : '+esc(x.admin_reply)+'</small>':'')+'</div>'+(admin?'<div><select data-issue-status="'+x.id+'">'+['À traiter','En cours','Résolu','Classé'].map(s=>'<option '+(x.status===s?'selected':'')+'>'+s+'</option>').join('')+'</select><textarea data-issue-reply="'+x.id+'" placeholder="Réponse au salarié">'+esc(x.admin_reply||'')+'</textarea><button type="button" class="secondary" data-issue-save="'+x.id+'">Enregistrer</button></div>':'<span>'+esc(x.status)+'</span>')+'</article>').join(''):'Aucun signalement.';
    box.querySelectorAll('[data-issue-photo]').forEach(b=>b.onclick=async()=>{const issue=(r.data||[]).find(x=>x.id===b.dataset.issuePhoto);if(!issue?.photo_path)return;const signed=await db.storage.from('chantier-photos').createSignedUrl(issue.photo_path,300);if(signed.error)alert(signed.error.message);else window.open(signed.data.signedUrl,'_blank','noopener');});
    if(admin){
      box.querySelectorAll('[data-issue-save]').forEach(b=>b.onclick=async()=>{const id=b.dataset.issueSave,status=box.querySelector('[data-issue-status="'+id+'"]').value,reply=box.querySelector('[data-issue-reply="'+id+'"]').value;const u=await db.from('site_issues').update({status,admin_reply:reply,updated_at:new Date().toISOString(),resolved_at:status==='Résolu'?new Date().toISOString():null}).eq('id',id);if(u.error)alert(u.error.message);else loadIssues();});
    }
  }
  async function loadTools(){
    const r=await db.from('tools_inventory').select('id,name,reference,quantity,condition,assigned_to,profiles(full_name)').order('name');
    const box=q('[data-tool-history]')||q('[data-my-tools]');if(!box)return;
    if(r.error){box.textContent=r.error.message;return;}
    const rows=(r.data||[]).filter(x=>admin||x.assigned_to===user.id);
    box.innerHTML=rows.length?rows.map(x=>'<article class="report-row"><div><b>'+esc(x.name)+'</b><small>Qté '+x.quantity+' · '+esc(x.condition)+' · '+esc(x.profiles?.full_name||'En stock')+' · '+esc(x.reference||'')+'</small></div></article>').join(''):'Aucun outil attribué.';
    const selects=panel.querySelectorAll('[name="tool_id"]');
    selects.forEach(s=>s.innerHTML='<option value="">Choisir un outil</option>'+rows.map(x=>'<option value="'+x.id+'">'+esc(x.name)+' · '+esc(x.profiles?.full_name||'En stock')+'</option>').join(''));
    if(admin&&q('[data-tool-history]')){
      const m=await db.from('tool_movements').select('*,profiles!tool_movements_employee_id_fkey(full_name),tools_inventory(name)').order('created_at',{ascending:false}).limit(100);
      if(!m.error&&m.data?.length)box.insertAdjacentHTML('beforeend',m.data.map(x=>'<small>'+new Date(x.created_at).toLocaleDateString('fr-FR')+' · '+esc(x.profiles?.full_name||'')+' · '+esc(x.movement_type)+' · '+esc(x.tools_inventory?.name||'')+' · Qté '+x.quantity+'</small>').join(''));
    }
  }
  async function loadFuel(){
    const r=await db.from('fuel_logs').select('*,profiles(full_name),sites(name)').order('fuel_date',{ascending:false}).limit(100);
    const box=q('[data-fuel-list]');if(box){if(r.error)box.textContent=r.error.message;else box.innerHTML=(r.data||[]).map(x=>'<article class="report-row"><div><b>'+esc(x.profiles?.full_name||'')+' · '+esc(x.vehicle)+'</b><small>'+esc(x.fuel_date)+' · '+esc(x.sites?.name||'')+' · '+x.litres+' L · '+money(x.amount)+'</small><small>'+esc(x.station||'')+' · '+esc(x.note||'')+'</small></div></article>').join('')||'Aucun plein enregistré.';}
  }
  async function loadTimeSummary(){
    const box=q('[data-time-summary]');if(!box)return;
    const [a,t]=await Promise.all([db.from('attendance').select('work_date,status,delay_minutes,delay_reason,employee_id,profiles(full_name)').eq('status','En retard').order('work_date',{ascending:false}).limit(100),db.from('time_entries').select('employee_id,clock_in,clock_out,break_minutes,profiles(full_name)').not('clock_out','is',null).order('clock_in',{ascending:false}).limit(500)]);
    if(a.error||t.error){box.textContent=a.error?.message||t.error?.message;return;}
    const target=Number(q('[data-weekly-target]')?.value||35),weekMs=7*86400000,groups={};
    for(const x of t.data||[]){const d=new Date(x.clock_in),monday=new Date(d);monday.setHours(0,0,0,0);monday.setDate(monday.getDate()-(monday.getDay()+6)%7);const key=x.employee_id+'|'+monday.toISOString().slice(0,10);const h=Math.max(0,(new Date(x.clock_out)-d)/3600000-Number(x.break_minutes||0)/60);groups[key]??={name:x.profiles?.full_name||'Salarié',hours:0};groups[key].hours+=h;}
    const overtime=Object.values(groups).filter(x=>x.hours>target).map(x=>'<li>'+esc(x.name)+' : '+x.hours.toFixed(2)+' h · dépassement indicatif '+(x.hours-target).toFixed(2)+' h</li>').join('');
    box.innerHTML='<h4>Retards enregistrés</h4>'+((a.data||[]).length?(a.data||[]).map(x=>'<p>'+esc(x.profiles?.full_name||'')+' · '+esc(x.work_date)+' · '+Number(x.delay_minutes||0)+' min · '+esc(x.delay_reason||'')+'</p>').join(''):'<p>Aucun retard déclaré dans la période.</p>')+'<h4>Heures au-dessus du seuil hebdomadaire ('+target+' h)</h4><ul>'+(overtime||'<li>Aucun dépassement indicatif détecté.</li>')+'</ul><small class="muted">Calcul indicatif à contrôler selon les contrats, les pauses et les règles applicables.</small>';
  }
  async function loadArchives(){
    const box=q('[data-site-archive]');if(!box)return;
    const r=await db.from('sites').select('id,name,city,active').order('name');if(r.error){box.textContent=r.error.message;return;}
    box.innerHTML=(r.data||[]).map(s=>'<article class="report-row"><div><b>'+esc(s.name)+'</b><small>'+esc(s.city||'')+' · '+(s.active?'Chantier actif':'Archivé')+'</small></div><button type="button" class="secondary" data-site-toggle="'+s.id+'" data-active="'+s.active+'">'+(s.active?'Archiver':'Réactiver')+'</button></article>').join('')||'Aucun chantier.';
    box.querySelectorAll('[data-site-toggle]').forEach(b=>b.onclick=async()=>{const u=await db.from('sites').update({active:b.dataset.active!=='true'}).eq('id',b.dataset.siteToggle);if(u.error)alert(u.error.message);else loadArchives();});
  }
  async function loadSav(){
    const box=q('[data-sav-list]');if(!box)return;
    const r=await db.from('service_interventions').select('*,sites(name),profiles!service_interventions_assigned_to_fkey(full_name)').order('created_at',{ascending:false}).limit(100);if(r.error){box.textContent=r.error.message;return;}
    box.innerHTML=(r.data||[]).map(x=>'<article class="report-row"><div><b>'+esc(x.client_name)+' · '+esc(x.priority)+'</b><small>'+esc(x.sites?.name||'')+' · '+esc(x.profiles?.full_name||'Non attribué')+' · '+esc(x.status)+'</small><p>'+esc(x.description)+'</p><small>'+esc(x.client_phone||'')+' · '+esc(x.resolution||'')+'</small></div><select data-sav-status="'+x.id+'">'+['À planifier','Planifiée','En cours','Terminée','Annulée'].map(s=>'<option '+(x.status===s?'selected':'')+'>'+s+'</option>').join('')+'</select></article>').join('')||'Aucune intervention SAV.';
    box.querySelectorAll('[data-sav-status]').forEach(s=>s.onchange=async()=>{const u=await db.from('service_interventions').update({status:s.value,updated_at:new Date().toISOString()}).eq('id',s.dataset.savStatus);if(u.error)alert(u.error.message);});
  }
  async function loadPdfReports(){
    const select=q('[data-pdf-report]');if(!select)return;
    const r=await db.from('daily_reports').select('id,work_date,profiles(full_name),sites(name)').order('work_date',{ascending:false}).limit(100);
    if(r.error){select.innerHTML='<option>'+esc(r.error.message)+'</option>';return;}
    select.innerHTML=(r.data||[]).map(x=>'<option value="'+x.id+'">'+esc(x.work_date)+' · '+esc(x.profiles?.full_name||'')+' · '+esc(x.sites?.name||'')+'</option>').join('')||'<option value="">Aucun rapport</option>';
  }
  async function printReport(){
    const id=q('[data-pdf-report]')?.value;if(!id)return;
    const w=window.open('','_blank');if(!w){alert('Autorise les fenêtres pop-up pour préparer le PDF.');return;}
    w.document.write('<p style="font:16px Arial;padding:24px">Préparation du rapport AS BatiPro…</p>');
    const [r,t,m]=await Promise.all([db.from('daily_reports').select('*,profiles(full_name),sites(name)').eq('id',id).single(),db.from('report_tasks').select('*').eq('report_id',id),db.from('report_photos').select('file_name,phase').eq('report_id',id)]);
    if(r.error){w.close();alert(r.error.message);return;}
    w.document.write('<html><head><title>Rapport AS BatiPro</title><style>body{font:14px Arial;padding:28px;color:#172033}h1{color:#1454a0}li{margin:6px 0}.meta{color:#475569}</style></head><body><h1>AS BatiPro — Rapport de chantier</h1><p class="meta">'+esc(r.data.work_date)+' · '+esc(r.data.profiles?.full_name||'')+' · '+esc(r.data.sites?.name||'')+'</p><h2>Travaux réalisés</h2><ul>'+(t.data||[]).map(x=>'<li>'+esc(x.task_name)+' — '+esc(x.quantity)+' '+esc(x.unit)+'</li>').join('')+'</ul><h2>Commentaire</h2><p>'+esc(r.data.comment||r.data.details||'')+'</p><h2>Pièces jointes</h2><ul>'+(m.data||[]).map(x=>'<li>'+esc(x.phase||'pendant')+' — '+esc(x.file_name)+'</li>').join('')+'</ul><script>window.onload=()=>window.print();<\/script></body></html>');
    w.document.close();
  }
  panel.querySelectorAll('[data-material-calc]').forEach(form=>{
    const siteSel=form.querySelector('[name="site_id"]');fillSites(siteSel,true);
    form.onsubmit=async e=>{e.preventDefault();const f=new FormData(form),lengths=[1,2,3,4,5].map(i=>Number(f.get('l'+i)||0)),base=lengths.reduce((a,b)=>a+b,0),waste=Number(f.get('waste')||0),total=base*(1+waste/100),kind=String(f.get('kind'));
      if(base<=0){form.querySelector('[data-calc-result]').textContent='Saisis au moins une longueur.';return;}
      form.querySelector('[data-calc-result]').textContent='Total : '+total.toLocaleString('fr-FR',{maximumFractionDigits:2})+' m ('+base.toFixed(2)+' m + '+waste+' % de marge).';
      const ins=await db.from('material_calculations').insert({employee_id:user.id,site_id:f.get('site_id')||null,title:kind+' — '+total.toFixed(2)+' m',calculation_type:'longueurs_tubes',inputs:{lengths,waste,kind},result:{base_m:base,total_m:total}});
      if(ins.error)form.querySelector('[data-calc-result]').textContent+=' · Enregistrement impossible : '+ins.error.message;
    };
  });
  const employeeSelects=panel.querySelectorAll('[data-employee-select], [data-skills-form] select[name="employee_id"], [data-tool-movement] select[name="employee_id"], [data-fuel-form] select[name="employee_id"], [data-sav-form] select[name="assigned_to"]');
  if(admin){
    loadEmployees().then(rows=>{
      employeeSelects.forEach(s=>{const keep=s.querySelector('option')?.outerHTML||'';s.innerHTML=keep+rows.filter(x=>x.active).map(x=>'<option value="'+x.id+'">'+esc(x.full_name)+'</option>').join('');});
      const tools=q('[data-tool-movement] select[name="tool_id"]');
      if(tools)db.from('tools_inventory').select('id,name,assigned_to').order('name').then(x=>{tools.innerHTML='<option value="">Choisir un outil</option>'+(x.data||[]).map(t=>'<option value="'+t.id+'">'+esc(t.name)+(t.assigned_to?' · Déjà attribué':' · En stock')+'</option>').join('');});
      loadSkills();loadTools();loadFuel();loadTimeSummary();loadSav();loadPdfReports();
    }).catch(err=>console.warn(err));
    loadIssues();loadArchives();
    q('[data-weekly-target]')?.addEventListener('change',loadTimeSummary);
    q('[data-skills-form]')?.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.currentTarget),{error}=await db.from('employee_skills').insert({employee_id:f.get('employee_id'),skill_name:f.get('skill_name'),skill_level:f.get('skill_level'),training_name:f.get('training_name')||null,qualification_name:f.get('qualification_name')||null,expires_on:f.get('expires_on')||null,notes:f.get('notes')||null,updated_by:user.id});if(error)alert(error.message);else{e.currentTarget.reset();loadSkills();}});
    q('[data-tool-movement]')?.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.currentTarget),toolId=f.get('tool_id'),employeeId=f.get('employee_id'),type=f.get('movement_type'),qty=Number(f.get('quantity')||1);const ins=await db.from('tool_movements').insert({tool_id:toolId,employee_id:employeeId,movement_type:type,quantity:qty,condition:type==='Endommagé'?'À réparer':null,notes:f.get('notes')||null,recorded_by:user.id});if(ins.error){alert(ins.error.message);return;}let update={updated_at:new Date().toISOString()};if(type==='Remise')update.assigned_to=employeeId;if(type==='Retour')update.assigned_to=null;if(type==='Perdu')update.condition='Perdu';if(type==='Endommagé')update.condition='À réparer';const u=await db.from('tools_inventory').update(update).eq('id',toolId);if(u.error)alert('Mouvement enregistré, mais inventaire non actualisé : '+u.error.message);e.currentTarget.reset();loadTools();});
    q('[data-fuel-form]')?.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.currentTarget),p={employee_id:f.get('employee_id'),vehicle:f.get('vehicle'),fuel_date:f.get('fuel_date'),site_id:f.get('site_id')||null,litres:Number(f.get('litres')),amount:Number(f.get('amount')),odometer_km:f.get('odometer_km')?Number(f.get('odometer_km')):null,station:f.get('station')||null,note:f.get('note')||null};const ins=await db.from('fuel_logs').insert(p);if(ins.error)alert(ins.error.message);else{e.currentTarget.reset();loadFuel();}});
    q('[data-sav-form]')?.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.currentTarget),p={client_name:f.get('client_name'),client_phone:f.get('client_phone')||null,priority:f.get('priority'),site_id:f.get('site_id')||null,description:f.get('description'),assigned_to:f.get('assigned_to')||null,scheduled_at:f.get('scheduled_at')?new Date(f.get('scheduled_at')).toISOString():null,created_by:user.id};const ins=await db.from('service_interventions').insert(p);if(ins.error)alert(ins.error.message);else{e.currentTarget.reset();loadSav();}});
    q('[data-pdf-export]')?.addEventListener('click',printReport);
  }else{
    fillSites(q('[data-issue-form] select[name="site_id"]'),false);
    loadSkills();loadIssues();loadTools();
    q('[data-issue-form]')?.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.currentTarget),out=q('[data-issue-notice]'),file=f.get('photo');let photoPath=null;if(file&&file.size){if(!file.type.startsWith('image/')){out.textContent='Choisis une image valide.';out.className='notice error';return;}if(file.size>12*1024*1024){out.textContent='Photo trop volumineuse (12 Mo maximum).';out.className='notice error';return;}photoPath=user.id+'/site-issues/'+crypto.randomUUID()+'-'+file.name.replace(/[^\\w.-]/g,'_');const up=await db.storage.from('chantier-photos').upload(photoPath,file,{contentType:file.type,upsert:false});if(up.error){out.textContent='Envoi de la photo impossible : '+up.error.message;out.className='notice error';return;}}const ins=await db.from('site_issues').insert({site_id:f.get('site_id'),reported_by:user.id,category:f.get('category'),title:f.get('title'),description:f.get('description'),photo_path:photoPath}).select('id').single();if(ins.error){if(photoPath)await db.storage.from('chantier-photos').remove([photoPath]);out.textContent=ins.error.message;out.className='notice error';}else{out.textContent='Signalement envoyé au patron.';const admins=await db.from('profiles').select('id').eq('role','admin').eq('active',true);for(const a of admins.data||[])await sendPushNotification?.('site_issue',ins.data.id,a.id,'Problème signalé sur chantier',String(f.get('title')),'./?open=issues');e.currentTarget.reset();loadIssues();}});
    q('[data-my-tool-movement]')?.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.currentTarget),ins=await db.from('tool_movements').insert({tool_id:f.get('tool_id'),employee_id:user.id,movement_type:f.get('movement_type'),quantity:Number(f.get('quantity')||1),notes:f.get('notes')||null,recorded_by:user.id}).select('id').single();const out=q('[data-my-tool-notice]');if(ins.error){out.textContent=ins.error.message;out.className='notice error';}else{out.textContent='Déclaration envoyée au patron.';const admins=await db.from('profiles').select('id').eq('role','admin').eq('active',true);for(const a of admins.data||[])await sendPushNotification?.('tool_movement',ins.data.id,a.id,'Matériel à vérifier',String(f.get('movement_type')),'./?open=tools');e.currentTarget.reset();loadTools();}});
    q('[data-fuel-form]')?.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.currentTarget),ins=await db.from('fuel_logs').insert({employee_id:user.id,vehicle:f.get('vehicle'),fuel_date:f.get('fuel_date'),site_id:f.get('site_id')||null,litres:Number(f.get('litres')),amount:Number(f.get('amount')),odometer_km:f.get('odometer_km')?Number(f.get('odometer_km')):null,station:f.get('station')||null}).select('id').single();const out=q('[data-fuel-notice]');if(ins.error){out.textContent=ins.error.message;out.className='notice error';}else{out.textContent='Plein envoyé au patron.';const admins=await db.from('profiles').select('id').eq('role','admin').eq('active',true);for(const a of admins.data||[])await sendPushNotification?.('fuel_log',ins.data.id,a.id,'Nouveau plein déclaré',String(f.get('vehicle'))+' · '+String(f.get('litres'))+' L','./?open=fuel');e.currentTarget.reset();}});
  }
  async function refreshOfflineStatus(){
    const pending=(await getItems('reports')).length+(await getItems('clock')).length;
    panel.querySelectorAll('[data-offline-count]').forEach(x=>x.textContent=String(pending));
    panel.querySelectorAll('[data-offline-state]').forEach(x=>x.textContent=navigator.onLine?'Connexion disponible. Synchronisation automatique des éléments en attente.':'Hors connexion : les rapports et pointages restent enregistrés sur ce téléphone.');
  }
  window.addEventListener('online',()=>syncOffline(db,user));
  window.addEventListener('offline',refreshOfflineStatus);
  refreshOfflineStatus();
  if(navigator.onLine)syncOffline(db,user);
}
