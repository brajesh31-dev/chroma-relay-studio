import {PALETTE,BACKGROUNDS,PRESETS,createBench,measure} from "./model.mjs";
const $=id=>document.getElementById(id);
const keys=["a","b","alphaA","alphaB","bg","order"];
const preset=location.hash.slice(1);
const bench=createBench(Object.hasOwn(PRESETS,preset)?PRESETS[preset]:PRESETS.signal);
function draft(){return Object.fromEntries(keys.map(k=>[k,$(k).value]));}
function readDraft(){
  for(const k of ["alphaA","alphaB"]) $(k+"-out").textContent=$(k).value+"%";
}
function sync(){
  for(const k of keys) $(k).value=String(bench.state[k]);
  readDraft();
}
function draw(m,msg){
  for(const mode of ["encoded","linear"]) {
    for(const k of ["a","b","both"]) {
      const c=m[mode][k];
      $(mode+"-"+k).setAttribute("fill",c.hex);
      $(mode+"-"+k+"-hex").textContent=c.hex;
    }
    $(mode+"-rgb").textContent=m[mode].both.rgb.join(" / ");
  }
  $("raw-a").textContent=PALETTE[m.state.a];
  $("raw-b").textContent=PALETTE[m.state.b];
  $("raw-bg").textContent=BACKGROUNDS[m.state.bg];
  $("applied-order").textContent=m.state.order==="b"?"B over A":"A over B";
  $("coverage").textContent=(m.alpha*100).toFixed(0)+"%";
  $("weights").textContent=m.weights.map(x=>(x*100).toFixed(0)+"%").join(" / ");
  $("history").textContent=bench.depth;
  $("undo").disabled=!bench.depth;
  $("status").textContent=msg;
}
function render(msg){draw(measure(bench.state),msg);}
$("form").addEventListener("input",()=>{
  readDraft();
  $("status").textContent="Draft changed. Apply to relay colors.";
});
$("swap").addEventListener("click",()=>{
  $("order").value=$("order").value==="b"?"a":"b";
  $("status").textContent="Draft order reversed. Apply to relay colors.";
});
$("form").addEventListener("submit",e=>{
  e.preventDefault();
  const changed=bench.apply(draft());
  sync();
  render(changed?"Color relay applied.":"No change.");
});
$("undo").addEventListener("click",()=>{
  bench.undo();
  sync();
  render("Previous relay restored.");
});
$("reset").addEventListener("click",()=>{
  bench.reset();
  sync();
  render("Opening relay restored.");
});
sync();
render("Opening relay.");
