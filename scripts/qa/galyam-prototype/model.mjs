// Synthetic workflow only. No credentials, networking, persistence or real assets.
export const ROLES = ['galyam','a','b','enertchad'];
export const MATERIALS = Object.freeze({filter:{fr:'Filtre industriel fictif',en:'Fictional industrial filter',unit:'pcs'},pump:{fr:'Pompe fictive',en:'Fictional pump',unit:'pcs'},valve:{fr:'Vanne fictive',en:'Fictional valve',unit:'pcs'}});
const parties=['a','b'];
const clone = x => JSON.parse(JSON.stringify(x));
const require = (condition, code) => {if(!condition) throw new Error(code);};
export function initial(){return {next:105,proposalNext:1,records:[
  {id:'D-101',owner:'a',kind:'surplus',material:'filter',quantity:6,status:'declared'},
  {id:'D-102',owner:'b',kind:'need',material:'filter',quantity:6,status:'declared'},
  {id:'D-103',owner:'a',kind:'surplus',material:'pump',quantity:2,status:'declared'},
  {id:'D-104',owner:'b',kind:'need',material:'valve',quantity:2,status:'declared'}
],proposals:[],audit:[]};}
const record=(s,id)=>s.records.find(x=>x.id===id);
const proposal=(s,id)=>s.proposals.find(x=>x.id===id);
const same=(a,b)=>a&&b&&a.owner!==b.owner&&a.kind==='surplus'&&b.kind==='need'&&a.material===b.material&&a.quantity===b.quantity&&a.status==='qualified'&&b.status==='qualified';
export function eligible(state){return state.records.filter(x=>x.kind==='surplus').flatMap(a=>state.records.filter(b=>same(a,b)).map(b=>({surplus:a.id,need:b.id,material:a.material,quantity:a.quantity})));}
export function apply(state,role,action,details={}){
  require(ROLES.includes(role),'role'); const s=clone(state); let refs=[];
  const decision=()=>require(role==='galyam','galyam_only');
  if(action==='declare'){
    require(parties.includes(role),'party_only'); require(['surplus','need'].includes(details.kind)&&Object.hasOwn(MATERIALS,details.material),'preset_only');
    const id='D-'+s.next++; s.records.push({id,owner:role,kind:details.kind,material:details.material,quantity:details.material==='filter'?6:2,status:'declared'});refs=[id];
  }else if(action==='qualify'||action==='reject'){
    decision();const r=record(s,details.id);require(r&&r.status==='declared','state');
    if(action==='qualify') require(details.checks&&['ownership','condition','hse'].every(k=>details.checks[k]===true),'checks_required');
    r.status=action==='qualify'?'qualified':'rejected';refs=[r.id];
  }else if(action==='propose'){
    decision();const a=record(s,details.surplus),b=record(s,details.need);require(same(a,b),'incompatible');
    const id='P-'+s.proposalNext++; s.proposals.push({id,surplus:a.id,need:b.id,material:a.material,quantity:a.quantity,approvals:{[a.owner]:false,[b.owner]:false},status:'proposed'});a.status=b.status='matched';refs=[id,a.id,b.id];
  }else if(action==='approve'){
    const p=proposal(s,details.id);require(p&&p.status==='proposed','state');require(parties.includes(role)&&Object.hasOwn(p.approvals,role),'own_proposal');require(!p.approvals[role],'already_approved');p.approvals[role]=true;refs=[p.id];
  }else if(action==='plan'||action==='close'){
    decision();const p=proposal(s,details.id);require(p,'state');
    if(action==='plan'){require(p.status==='proposed'&&Object.values(p.approvals).every(Boolean),'both_consents');p.status='planned';}
    else {require(p.status==='planned'&&details.checks&&details.checks.documents===true&&details.checks.receipt===true,'transfer_checks');p.status='closed';record(s,p.surplus).status=record(s,p.need).status='closed';}
    refs=[p.id,p.surplus,p.need];
  }else throw new Error('unknown_action');
  s.audit.push({seq:s.audit.length+1,time:new Date().toISOString(),role,action,refs});return s;
}
export function view(state,role){
  require(ROLES.includes(role),'role');const counts={declared:0,qualified:0,matched:0,rejected:0,closed:0,proposals:0,planned:0};
  const records=role==='galyam'||role==='enertchad'?state.records:state.records.filter(x=>x.owner===role);
  for(const r of records) counts[r.status]++;
  const proposals=role==='galyam'||role==='enertchad'?state.proposals:state.proposals.filter(p=>Object.hasOwn(p.approvals,role));
  counts.proposals=proposals.filter(p=>p.status==='proposed').length; counts.planned=proposals.filter(p=>p.status==='planned').length;
  if(role==='enertchad')return {counts,records:[],proposals:[],eligible:[],audit:[]};
  if(role==='galyam')return clone({counts,records,proposals,eligible:eligible(state),audit:state.audit});
  return clone({counts,records,proposals:proposals.map(p=>({id:p.id,ownRecord:record(state,p.surplus).owner===role?p.surplus:p.need,material:p.material,quantity:p.quantity,status:p.status,approved:p.approvals[role],allApproved:Object.values(p.approvals).every(Boolean)})),eligible:[],audit:state.audit.filter(e=>e.role===role).map(e=>({...e,refs:e.refs.filter(id=>id.startsWith('P-')||records.some(r=>r.id===id))}))});
}
