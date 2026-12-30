// Usage: node scripts/audit-german-phrases.mjs <builder.html> <sheet-fixture.json> <forms.json.gz>
// The sheet fixture is a PRIVATE JSON object keyed by tab title, each tab as rows including header.
// Sheet1 contains only F:J, other tabs use the widths of the server's allowlist. Never commit it.
import fs from 'node:fs';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
const [htmlFile,sheetFile,dictFile]=process.argv.slice(2);
assert(htmlFile&&sheetFile&&dictFile,'Pass the page, the authorized Sheet fixture, and the forms dictionary');
const html=fs.readFileSync(htmlFile,'utf8'), source=JSON.parse(fs.readFileSync(sheetFile,'utf8'));
const dict=JSON.parse(zlib.gunzipSync(fs.readFileSync(dictFile)));
const drawers=['Präpositionen','Artikel','Adjektive','Nomen-Vorschau','Regionale Varianten'];
const wheelData=Object.fromEntries(drawers.map(k=>[k,source[k].slice(1)]));
function slice(from,to){const a=html.indexOf(from),b=html.indexOf(to,a+1);assert(a>=0&&b>a,from);return html.slice(a,b)}
const part1=slice('const prepRows','const $=id');
const part2=slice('const normal=','async function loadNomen');
const api=new Function('wheelData','deny',part1+part2+`return {build, prepRows, articles, adjectives, phraseCase, articleAvailable, demoNouns, sheetNouns, regionSet:v=>{region=v}};`)(wheelData,msg=>{throw Error(msg)});
const h=source.Sheet1[0];
const normalized=api.sheetNouns({headers:[h],data:source.Sheet1.slice(1)},dict);
const keys=new Set(normalized.map(n=>n[1]+':'+n[0]));
const pool=[...normalized,...api.demoNouns.filter(n=>!keys.has(n[1]+':'+n[0]))];
const strongTest={a:['en','e','es','e'],d:['em','er','em','en'],g:['en','er','en','er']};
const weakTest={a:['en','e','e','en'],d:['en','en','en','en'],g:['en','en','en','en']};
const Aname={a:'für',d:'mit',g:'wegen'};
const caseCounts={a:0,d:0,g:0};
for(const [p,g] of api.prepRows){
 if(g==='w'){assert.equal(api.phraseCase(g,'at'),'d');assert.equal(api.phraseCase(g,'to'),'a');caseCounts.d++;caseCounts.a++;}
 else{assert.equal(api.phraseCase(g,'at'),g);assert.equal(api.phraseCase(g,'to'),g);caseCounts[g]++;}
}
let checked=0,represented=0,uncertain=0;const nounCounts={};
for(const plural of [false,true]){
 const unique=new Map();
 for(const n of pool){if(!(plural?n[3]:n[0]))continue;const key=plural?[n[0],n[1],n[3]].join(':'):[n[1],n[0]].join(':');if(!unique.has(key))unique.set(key,n);}
 nounCounts[plural?'plural':'singular']=unique.size;
 for(const region of ['DE','AT','CH']){
  api.regionSet(region);
  for(const n of unique.values()){
   const nounGender=plural?3:'mfn'.indexOf(n[0]==='Tram'?(region==='CH'?'n':'f'):(n[0]==='E-Mail'?(region==='DE'?'f':'n'):(/^(Joghurt|Jogurt)$/.test(n[0])?(region==='DE'?'m':'n'):n[1])));
   for(const c of ['a','d','g']){
    for(const {key} of api.articles){
     for(const adj of ['', 'neu']){
      if(!api.articleAvailable(c,nounGender,key,adj))continue;
      const x=api.build(Aname[c],c,'at',key,adj,n,plural);
      assert.equal(x.c,c);assert(x.word&&x.word!=='—'&&!x.word.includes('undefined'));
      assert(key==='none'?!x.a:!!x.a);
      const mixed=key==='ind'||key==='neg'||key.startsWith('poss-')||key.startsWith('ind-');
      const expect=key==='none'||(mixed&&c==='a'&&nounGender===2)?strongTest[c][nounGender]:weakTest[c][nounGender];
      assert.equal(x.e,expect);
      assert.equal(x.adjWord,adj?'neu'+expect:'');
      assert.equal(x.phrase,[Aname[c],x.a,x.adjWord,x.word].filter(Boolean).join(' '));
      checked++;
      const multiplicity=(adj?api.adjectives.length-1:1)*caseCounts[c];
      represented+=multiplicity;if(x.uncertain)uncertain+=multiplicity;
     }
    }
   }
  }
 }
}
for(const [lemma,] of api.adjectives.filter(r=>r[0])){
 for(const [c,tests] of Object.entries(strongTest)){
  for(const [i,gender] of ['m','f','n','n'].entries()){
   const result=api.build(Aname[c],c,'at','none',lemma,['Test',gender,'Tests','Tests','test','','','Tests','tests',true],i===3);
   assert.equal(result.e,tests[i]);assert(result.adjWord.endsWith(tests[i]));
   assert(!/(?:undefined|NaN|ee(?:m|n|r|s)?$)/.test(result.adjWord),lemma);
  }
 }
}
api.regionSet('DE');
// Extra public regression fixtures for useful patterns absent from a particular Sheet edition.
const examplesOnly=[['Auto','n','Autos','Autos','car','Auto','Auto','Autos','cars',true],['Herz','n','Herzens','Herzen','heart','Herz','Herzen','Herzen','hearts',true]];
const find=(word,gender)=>[...pool,...examplesOnly].find(n=>n[0]===word&&n[1]===gender);
const pairs=[
 ['mit','d','at','def','älter','Verwandte','f',false,'mit der älteren Verwandten'],
 ['für','a','at','def','jung','Verwandte','m',true,'für die jungen Verwandten'],
 ['für','a','at','none','','Verwandte','m',true,'für Verwandte'],
 ['mit','d','at','def','','Kranke','f',false,'mit der Kranken'],
 ['ohne','a','at','ind','','Kranke','m',false,'ohne einen Kranken'],
 ['für','a','at','none','','Jugendliche','f',true,'für Jugendliche'],
 ['mit','d','at','def','jung','Jugendliche','f',true,'mit den jungen Jugendlichen'],
 ['mit','d','at','poss-euer','alt','Auto','n',true,'mit euren alten Autos'],
 ['mit','d','at','poss-mein','klein','Kind','n',true,'mit meinen kleinen Kindern'],
 ['für','a','at','poss-mein','klein','Kind','n',false,'für mein kleines Kind'],
 ['in','w','at','def','ruhig','Schule','f',false,'in der ruhigen Schule'],
 ['in','w','to','def','ruhig','Schule','f',false,'in die ruhige Schule'],
 ['wegen','g','at','poss-mein','krank','Herz','n',false,'wegen meines kranken Herzens'],
 ['wegen','g','at','none','stark','Regen','m',false,'wegen starken Regens'],
 ['in','w','at','def','ruhig','Tram','f',false,'in der ruhigen Tram']
];
for(const [p,g,d,art,adj,n,gen,pl,want] of pairs){const found=find(n,gen);assert(found,n);assert.equal(api.build(p,g,d,art,adj,found,pl).phrase,want);}
function glossFixture(prep,n){const code=slice('function gloss(id)','function hideGloss');return new Function('data','value','selected',code+`return gloss('prep')`)({prep:[prep]},k=>k==='number'?n:'at',{prep:0});}
assert.match(glossFixture({word:'zwischen',group:'w',gloss:'between'},'s'),/second reference/);
assert.equal(glossFixture({word:'zwischen',group:'w',gloss:'between'},'p'),'between');
assert.match(glossFixture({word:'seit',group:'d',gloss:'since'},'s'),/period of time/);
assert.match(glossFixture({word:'während',group:'g',gloss:'during'},'s'),/time period or event/);
console.log(JSON.stringify({nounCounts,articles:api.articles.length,adjectives:api.adjectives.length-1,caseCounts,checked,represented,uncertain,naturalExamples:pairs.length,contextChecks:4}));
