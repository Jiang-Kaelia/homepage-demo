/* Optional offline canvas capture: npm install --no-save @napi-rs/canvas@0.1.100 */
const {createCanvas}=require("@napi-rs/canvas");
const fs=require("node:fs"), path=require("node:path");
require("./data.js");require("./engine.js");require("./view.js");
const out=process.argv[2]||".tmp";
fs.mkdirSync(out,{recursive:true});
const samples=require("./questions.json");
for(const [i,q] of samples.entries()){
  const canvas=createCanvas(1,1), r=QA.ask(q);
  const state=paintPage(canvas,r,Number(process.argv[3]||1.5));
  if(!state.zones.some(z=>z.action==="ask"))throw Error("Missing submit button");
  if(!state.zones.some(z=>z.action.startsWith("https://static.cninfo.com.cn/")))throw Error(q);
  fs.writeFileSync(path.join(out,"Q"+String(i+1).padStart(2,"0")+".png"),canvas.toBuffer("image/png"));
}
