import test from "node:test";
import assert from "node:assert/strict";
import {PALETTE,BACKGROUNDS,DEFAULT,decode,encode,measure,createBench} from "../site/model.mjs";
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-12);
const rgb=h=>[1,3,5].map(i=>Number("0x"+h.slice(i,i+2)));
function independent(s,linear) {
  const a=s.alphaA/100,b=s.alphaB/100;
  const factors=s.order==="b"?[a-a*b,b,1-a-b+a*b]:[a,b-a*b,1-a-b+a*b];
  const colors=[PALETTE[s.a],PALETTE[s.b],BACKGROUNDS[s.bg]].map(rgb);
  return colors[0].map((_,i)=>{
    let sum=0;
    for(let j=0;j<3;j++){
      const x=colors[j][i]/255;
      const value=linear?(x>.04045?Math.pow((x+.055)/1.055,2.4):x/12.92):x;
      sum+=factors[j]*value;
    }
    const result=linear?(sum>.0031308?1.055*Math.pow(sum,1/2.4)-.055:sum*12.92):sum;
    return Math.max(0,Math.min(1,result))*255;
  });
}
test("transfer and independent weighted composition",()=>{
  let count=0;
  for(let i=0;i<=255;i++) near(encode(decode(i/255)),i/255);
  for(const a of Object.keys(PALETTE))
  for(const b of Object.keys(PALETTE))
  for(const bg of Object.keys(BACKGROUNDS))
  for(let alphaA=0;alphaA<=100;alphaA+=10)
  for(let alphaB=0;alphaB<=100;alphaB+=10)
  for(const order of ["a","b"]){
    const s={a,b,bg,alphaA,alphaB,order},m=measure(s);
    for(const linear of [false,true]){
      const actual=m[linear?"linear":"encoded"];
      for(const [key,settings] of [
        ["both",s],["a",{...s,alphaB:0}],["b",{...s,alphaA:0}]
      ]){
        const expected=independent(settings,linear);
        for(let i=0;i<3;i++) {
          const v=expected[i], actualByte=actual[key].rgb[i];
          assert.ok(Math.abs(actualByte-v)<=.5000000001);
          // Exact half ties can differ only by binary floating-point ordering.
          if(Math.abs(v-Math.floor(v)-.5)>1e-10) assert.equal(actualByte,Math.round(v));
        }
        assert.deepEqual(rgb(actual[key].hex),actual[key].rgb);
      }
    }
    near(m.alpha,1-(1-alphaA/100)*(1-alphaB/100));
    near(m.weights.reduce((sum,x)=>sum+x,0),1);
    const x=alphaA/100,y=alphaB/100;
    const independentWeights=order==="b"?[x-x*y,y,1-x-y+x*y]:[x,y-x*y,1-x-y+x*y];
    m.weights.forEach((weight,i)=>near(weight,independentWeights[i]));
    count++;
  }
  assert.equal(count,26136);
});
test("exact default, opaque, background, order and transactions",()=>{
  const m=measure(DEFAULT);
  assert.equal(m.encoded.both.hex,"#8040BF");
  assert.equal(m.linear.both.hex,"#BC89E1");
  assert.equal(measure({...DEFAULT,order:"a"}).encoded.both.hex,"#BF4080");
  assert.equal(measure({...DEFAULT,alphaA:0,alphaB:0}).linear.both.hex,"#FFFFFF");
  assert.equal(measure({...DEFAULT,alphaB:100}).encoded.both.hex,"#0000FF");
  const normalized=measure({a:"unknown",b:"__proto__",bg:"unknown",alphaA:999,alphaB:-5});
  assert.deepEqual(normalized.state,{...DEFAULT,alphaA:100,alphaB:0});
  const bench=createBench();
  assert.equal(bench.apply(DEFAULT),false);
  assert.ok(bench.apply({...DEFAULT,order:"a"}));
  assert.ok(bench.undo());
  assert.deepEqual(bench.state,DEFAULT);
  for(let i=0;i<40;i++) bench.apply({...DEFAULT,alphaA:(i%11)*10});
  assert.equal(bench.depth,32);
  bench.reset();
  assert.equal(bench.depth,0);
  assert.deepEqual(bench.state,DEFAULT);
});
