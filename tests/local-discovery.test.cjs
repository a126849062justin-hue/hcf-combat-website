const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const guides = ['hsinchu-muay-thai','miaoli-hsinchu-muay-thai'];
const base = 'https://www.hsinchucombat.com/';

test('both guides show class facts without JavaScript and link to the same gym and services',()=>{
  for (const slug of guides) {
    const raw = read(slug+'.html');
    const text = raw.split('<main')[1].split('</main>')[0].replace(/<[^>]+>/g,'');
    for (const fact of ['新竹市北區林森路 301 號 2 樓','19:00','11:00','400 元','1400 元','2400 元','滿 3 人','預計回到出發地']) {
      assert(text.includes(fact),slug+fact);
    }
    const graph = JSON.parse(raw.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1])['@graph'];
    assert.equal(graph[0].url,base+slug);
    assert.equal(graph[0].about['@id'],base+'#org');
    assert.deepEqual(graph[0].mentions.map(item=>item['@id']),[base+'group-classes#service',base+'private-training#service']);
    for(const faq of graph.find(item=>item['@type']==='FAQPage')?.mainEntity || []) {
      assert(text.includes(faq.name) && text.includes(faq.acceptedAnswer.text));
    }
  }
});

test('outbound, return and next-day times are separate and invalid entries cannot yield a time',()=>{
  const field = minutes => ({valueAsNumber:minutes,validity:{valid:true},setAttribute(){},addEventListener(){},closest(){return {};}});
  const fields = {travel:field(45),'travel-back':field(45),'range-note':{}};
  const cards = ['19:00','11:00'].map(start=>({
    dataset:{start}, parts:{},querySelector(k){return this.parts[k] ||= {};}
  }));
  const document = {getElementById:key=>fields[key],querySelectorAll:()=>cards};
  let calculate;
  vm.runInNewContext(read('hcf-commute.js'),{document,window:{addEventListener(_,fn){calculate=fn;}}});
  const display = () => cards.flatMap(card=>['[data-out]','[data-back]'].map(k=>card.parts[k].textContent));
  assert.deepEqual(display(),['18:00','21:00','10:00','13:00']);
  fields.travel.valueAsNumber=25;
  fields['travel-back'].valueAsNumber=225;
  calculate();
  assert.deepEqual(display(),['18:20','00:00','10:20','16:00']);
  assert(!cards[0].parts.small.hidden && cards[1].parts.small.hidden);
  fields['travel-back'].validity.valid=false;
  calculate();
  assert.deepEqual(display(),['18:20','–','10:20','–']);
  assert(cards[0].parts.small.hidden && !fields['range-note'].hidden);
});
