const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('assets/chrome/coherence-20261013.js','utf8');
const start=source.indexOf("  var mq=matchMedia('(min-width:1000px)'),busy=false");
const end=source.indexOf('  /* Carnets : le filet',start);
assert(start>0&&end>start);
function fixture(original,priority='important'){
 const media={matches:true},attrs=new Set(),values=new Map(original?[['grid-template-columns',original]]:[]),priorities=new Map(original?[['grid-template-columns',priority]]:[]);
 const grid={style:{getPropertyValue:k=>values.get(k)||'',getPropertyPriority:k=>priorities.get(k)||'',setProperty(k,v,p){values.set(k,v);priorities.set(k,p)},removeProperty(k){values.delete(k);priorities.delete(k)}},hasAttribute:k=>attrs.has(k),setAttribute:k=>attrs.add(k),removeAttribute:k=>attrs.delete(k)};
 const cards=Array.from({length:9},(_,i)=>{const flags=new Set();return{offsetWidth:300,style:{gridColumn:''},hasAttribute:k=>flags.has(k),setAttribute:k=>flags.add(k),removeAttribute:k=>flags.delete(k),getBoundingClientRect(){const value=values.get('grid-template-columns')||'';const cols=value.startsWith('repeat(3,')?3:value===original&&original?4:5;return{top:Math.floor(i/cols)*450}}}});
 grid.children=cards;
 const context={matchMedia:()=>media,getComputedStyle:n=>n===grid?{display:'grid'}:{position:'static',gridColumnStart:'auto',gridColumnEnd:'auto'}};
 vm.createContext(context);vm.runInContext(source.slice(start,end),context);
 return{grid,media,values,priorities,run:()=>context.fit(grid)};
}
test('authored minimum card width survives repeated observer passes and mobile reset',()=>{
 const original='repeat(auto-fit,minmax(min(240px,100%),1fr))';const f=fixture(original);
 f.run();assert.equal(f.values.get('grid-template-columns'),'repeat(3,minmax(0,1fr))');
 f.run();assert.equal(f.values.get('grid-template-columns'),'repeat(3,minmax(0,1fr))','measure from authored four-column layout again');
 f.media.matches=false;f.run();assert.equal(f.values.get('grid-template-columns'),original);assert.equal(f.priorities.get('grid-template-columns'),'important');
 assert(f.grid.children.every(c=>c.style.gridColumn===''));
 f.media.matches=true;f.run();assert.equal(f.values.get('grid-template-columns'),'repeat(3,minmax(0,1fr))');
});
test('an authored non-important template retains its priority',()=>{const f=fixture('repeat(auto-fit,minmax(240px,1fr))','');f.run();f.media.matches=false;f.run();assert.equal(f.priorities.get('grid-template-columns'),'');});
test('a grid without an inline template returns to stylesheet control',()=>{const f=fixture('');f.grid.children=f.grid.children.slice(0,6);f.run();assert(f.grid.hasAttribute('data-et-cols'));f.media.matches=false;f.run();assert.equal(f.values.has('grid-template-columns'),false);assert.equal(f.grid.hasAttribute('data-et-cols'),false);});
