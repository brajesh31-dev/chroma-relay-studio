export const PALETTE = Object.freeze({
  red: "#FF0000", blue: "#0000FF", citron: "#FFE44B",
  teal: "#00D7AE", black: "#000000", chalk: "#FFFFFF"
});
export const BACKGROUNDS = Object.freeze({
  chalk: "#FFFFFF", ink: "#171620", paper: "#F4EEDD"
});
export const DEFAULT = Object.freeze({
  a: "red", b: "blue", alphaA: 50, alphaB: 50, bg: "chalk", order: "b"
});
export const PRESETS = Object.freeze({
  signal: DEFAULT,
  orbit: Object.freeze({a:"citron",b:"blue",alphaA:70,alphaB:40,bg:"ink",order:"b"}),
  pulse: Object.freeze({a:"teal",b:"red",alphaA:60,alphaB:80,bg:"paper",order:"a"}),
  veil: Object.freeze({a:"chalk",b:"black",alphaA:30,alphaB:60,bg:"ink",order:"b"})
});
const choice = (v, choices, fallback) => Object.hasOwn(choices,v) ? v : fallback;
const opacity = (v, fallback) => {
  const n=Number(v);
  return Number.isFinite(n) ? Math.max(0,Math.min(100,Math.round(n/10)*10)) : fallback;
};
export function normalize(s={}) {
  return {
    a:choice(s.a,PALETTE,DEFAULT.a),b:choice(s.b,PALETTE,DEFAULT.b),
    alphaA:opacity(s.alphaA,50),alphaB:opacity(s.alphaB,50),
    bg:choice(s.bg,BACKGROUNDS,DEFAULT.bg),order:s.order==="a"?"a":"b"
  };
}
export const decode = c => c<=.04045 ? c/12.92 : ((c+.055)/1.055)**2.4;
export const encode = c => c<=.0031308 ? 12.92*c : 1.055*c**(1/2.4)-.055;
function channels(hex) {
  return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
}
function over(source,alpha,dest) {
  return source.map((v,i)=>alpha*v+(1-alpha)*dest[i]);
}
function output(values,linear) {
  const rgb=values.map(v=>Math.round(Math.min(1,Math.max(0,linear?encode(v):v))*255));
  const hex="#"+rgb.map(v=>v.toString(16).padStart(2,"0")).join("").toUpperCase();
  return {rgb,hex};
}
export function composite(raw,linear=false) {
  const s=normalize(raw),a=s.alphaA/100,b=s.alphaB/100;
  const convert=v=>channels(v).map(c=>linear?decode(c):c);
  const back=convert(BACKGROUNDS[s.bg]),A=convert(PALETTE[s.a]),B=convert(PALETTE[s.b]);
  const onlyA=over(A,a,back),onlyB=over(B,b,back);
  const result=s.order==="b"?over(B,b,onlyA):over(A,a,onlyB);
  return {a:output(onlyA,linear),b:output(onlyB,linear),both:output(result,linear)};
}
export function measure(raw) {
  const s=normalize(raw),a=s.alphaA/100,b=s.alphaB/100;
  return {
    state:s,encoded:composite(s),linear:composite(s,true),
    alpha:1-(1-a)*(1-b),
    weights:s.order==="b"?[a*(1-b),b,(1-a)*(1-b)]:[a,b*(1-a),(1-a)*(1-b)]
  };
}
export function createBench(input=DEFAULT) {
  let value=normalize(input),history=[];
  return Object.freeze({
    get state(){return {...value};},
    get depth(){return history.length;},
    apply(draft) {
      const next=normalize(draft);
      if(JSON.stringify(next)===JSON.stringify(value)) return false;
      history.push(value);
      if(history.length>32) history.shift();
      value=next;
      return true;
    },
    undo() {
      if(!history.length) return false;
      value=history.pop();
      return true;
    },
    reset(){value=normalize(input);history=[];}
  });
}
