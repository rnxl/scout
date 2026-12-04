const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {parseHTML, DOMParser} = require('../.qa/node_modules/linkedom');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
const category = JSON.parse(fs.readFileSync(path.join(__dirname, 'walmart-category.json'), 'utf8'));
const page = data => '<title>Walmart</title><script id="__NEXT_DATA__" type="application/json">' + JSON.stringify(data) + '</script>';
const laptop = {usItemId:'TEST-LAPTOP',name:'Example Laptop 16 GB RAM',priceInfo:{currentPrice:{price:450},wasPrice:{price:700}},canonicalUrl:'/ip/test/123'};
const headphones = {usItemId:'TEST-HEADPHONES',name:'Example Wireless Headphones',priceInfo:{linePrice:'$99.00',wasPrice:'$149.00'},canonicalUrl:'/ip/test/456'};
const {document} = parseHTML(html);
const saved = {stores:['walmart'],searches:['camera','television','Samsung TV','laptop','headphones'],minDiscount:30,products:{}};
const calls = [];
let interval;
let blockTV = false;
const context = vm.createContext({document, DOMParser, URL, AbortSignal, structuredClone, console, window:{},
  localStorage:{getItem:k=>k==='scout-multistore-v1'?JSON.stringify(saved):null,setItem(){}},
  setInterval:(fn,ms)=>interval=ms,
  fetch:async(url,options)=>{
    calls.push({url,options});
    return {ok:true,text:async()=>url.includes('tv-home-theater')?(blockTV?'<title>Robot or human?</title>':page(category)):url.includes('/cp/laptops/')?page({products:[laptop]}):url.includes('/cp/headphones/')?page({products:[headphones]}):'<title>Robot or human?</title>'};
  }
});
vm.runInContext(script, context);
async function ready() {
  for(let attempt=0;attempt<100;attempt++) {
    if(!vm.runInContext('running',context)) return;
    await new Promise(resolve=>setImmediate(resolve));
  }
  throw Error('Scan did not finish');
}
function prices() { return [...document.querySelectorAll('.price')].map(el=>Number(el.textContent.replace(/[$,]/g,''))); }
function descending(values) { assert.deepEqual(values,[...values].sort((a,b)=>b-a)); }
(async()=>{
  await ready();
  const state=vm.runInContext('state',context);
  assert.equal(interval,60000);
  assert.equal(state.storeStatus.walmart.label,'Partial');
  assert.match(state.storeStatus.walmart.detail,/Category pages filtered by title/);
  assert.equal(Object.keys(state.products).length,6);
  assert.equal(calls.filter(c=>c.url.includes('tv-home-theater')).length,1,'TV searches share one category fetch per cycle');
  assert(calls[0].url.includes('/search?q=camera'),'A blocked first search cannot prevent supported categories from loading');
  assert(calls.every(c=>c.options.credentials==='omit'&&c.options.cache==='no-store'));
  const tv=state.products['walmart:18211860310'];
  assert.equal(tv.price,249.97);assert.equal(tv.listPrice,428);assert.equal(tv.discount,42);
  assert(tv.url.endsWith('?conditionGroupCode=3'),'Open-box condition is preserved in the store link');
  assert.deepEqual(Array.from(tv.queries),['television','Samsung TV']);
  assert.equal(state.products['walmart:TEST-LAPTOP'].price,450);
  assert.equal(vm.runInContext('matchesWalmartQuery("LG OLED TV", "Samsung TV")',context),false);
  assert.equal(vm.runInContext('matchesWalmartQuery("Samsung QLED TV", "Samsung television")',context),true);
  assert.equal(vm.runInContext('matchesWalmartQuery("Laptop", "headphones")',context),false);
  context.extra=[{store:'walmart',id:'HIGH',title:'High-priced TV',price:999,listPrice:1500,url:'https://www.walmart.com/ip/test/1'}, {store:'walmart',id:'LOW',title:'Low-priced TV',price:90,listPrice:200,url:'https://www.walmart.com/ip/test/2'}];
  vm.runInContext('record(extra,"television",new Date().toISOString());render()',context);
  descending(prices());assert.equal(prices()[0],999);
  assert(prices().includes(90),'Higher discount does not outrank higher current price');
  const {Event}=parseHTML('<html></html>').window;
  document.querySelector('[data-filter="all"]').dispatchEvent(new Event('click'));
  descending(prices());assert.equal(prices().length,8);
  document.querySelector('[data-filter="deals"]').dispatchEvent(new Event('click'));
  descending(prices());assert(prices().length<8);
  await vm.runInContext('scan()',context);
  assert.equal(calls.filter(c=>c.url.includes('tv-home-theater')).length,2,'A new cycle fetches fresh category data');
  blockTV=true;
  vm.runInContext('state.products={};state.searches=["television","laptop","headphones"]',context);
  await vm.runInContext('scan()',context);
  assert.equal(state.storeStatus.walmart.label,'Partial');
  assert.equal(Object.keys(state.products).length,2,'A blocked TV category does not prevent laptop and headphone prices');
  console.log('PASS: captured Walmart category prices, legacy search prices, title filters, category caching, partial failures, condition links, and descending prices in both views');
})().catch(e=>{console.error(e);process.exitCode=1});
