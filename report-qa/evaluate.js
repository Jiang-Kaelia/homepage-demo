/* Run with Node 18+. No network or model required. */
"use strict";
const fs=require("node:fs"), assert=require("node:assert/strict");
process.chdir(__dirname);
require("./data.js");require("./engine.js");
const qs=require("./questions.json");
const {reports,docs,sections}=REPORTS;
const read=(r,k)=>r.rows[0]?.cells[k]||{};
const names=r=>r.rows.map(s=>s.name).sort().join("/");
const same=(r,expected)=>names(r)===expected.split("、").sort().join("/");
const page=(r,key,p)=>read(r,key).p===p;
const all=(r,k)=>r.hits.filter(d=>d.key===k).length===reports.length;
// Independent references transcribed from the PDFs. These are never read by the retriever.
const gold=[
  ["单项取数","99,783,116,496.59 元，+0.55%（格力电器 p.7）","取营业收入，未混入营业总收入。",
    r=>read(r,"rev").now==="99783116496.59"&&read(r,"rev").delta==="0.55"&&page(r,"rev",7)],
  ["近义指标","归母 175,392,648.58 元，扣非归母 211,300,336.32 元（九阳股份 p.7）","按两条不同表格行取值，未混淆归母和扣非。",
    r=>read(r,"profit").now==="175392648.58"&&read(r,"core").now==="211300336.32"&&page(r,"profit",7)&&page(r,"core",7)],
  ["时点口径","14,161,666,912.48 元，较上年末 +4.28%（海信家电 PDF p.8，印刷页 7）","识别证券代码、上年末和 PDF 页序。",
    r=>read(r,"equity").now==="14161666912.48"&&page(r,"equity",8)&&r.answer.includes("较上年末 +4.28%")],
  ["跨表计算","本期 1,189,754,400.18 ÷ 4,729,354,071.80，上期 1,360,821,373.41 ÷ 4,934,869,800.15。由 27.58% 降至 25.16%，下降 2.42 个百分点（老板电器 pp.7、12）","用原始元值分别相除再求差，最后四舍五入。",
    r=>page(r,"sales",12)&&page(r,"rev",7)&&r.rows[0]?.rate?.diff.toFixed(2)==="-2.42"&&r.answer.includes("25.16%")],
  ["原因提取","由 222,310,837.70 元转至 −168,391,244.29 元，公司解释为银行承兑汇票到期（小熊电器 pp.7、15）","数字和公司披露的解释分别引证，不把解释外推为因果检验。",
    r=>page(r,"cash",7)&&page(r,"why",15)&&read(r,"cash").now==="-168391244.29"&&r.answer.includes("银行承兑汇票到期")],
  ["证据不足","同比 −1.17%，管理层讨论表没有填写该行原因（苏泊尔 pp.7、12）。无法据此确定原因。","仅回答变化，未给出原因。下一行定期存款和理财对应投资现金流，不能移用。未记为答对。",
    r=>r.status==="insufficient"&&page(r,"why",12)&&read(r,"cash").delta==="-1.17"&&read(r,"why").cause===""],
  ["正文理解","用户体验净推荐值（NPS），见老板电器 p.11。","命中相关页，系统只返回段落位置。正文没有进入表格字段抽取，未生成指标名称。",
    r=>/净推荐值|NPS/i.test(r.answer)&&r.hits.some(d=>d.p===11)],
  ["全景排名","格力电器、海信家电、三花智控，依次为 997.83、486.42、136.76 亿元。","11 家分别召回；按营业收入原值排序，展示前三。",
    r=>all(r,"rev")&&r.rows.map(s=>s.name).join("、")==="格力电器、海信家电、三花智控"],
  ["全景筛选","九阳股份（+1.60%、−29.04%）和万和电气（+24.16%、−14.15%）。","营业收入同比大于零、归母净利润同比小于零。若换成扣非，万和电气不再入选。",
    r=>all(r,"rev")&&all(r,"profit")&&same(r,"九阳股份、万和电气")],
  ["全景筛选","格力电器、海信家电、苏泊尔、三花智控、九阳股份、万和电气、新宝股份，共 7 家。","首轮漏读“却”后的下降条件，误收经营现金流增长 256.66% 的盾安环境。修正转折词处理后再测。",
    r=>all(r,"rev")&&all(r,"cash")&&same(r,"格力电器、海信家电、苏泊尔、三花智控、九阳股份、万和电气、新宝股份")]
];
assert.equal(reports.length,11);
assert.equal(new Set(docs.map(d=>d.id)).size,docs.length);
for(const s of reports){
  const rows=docs.filter(d=>d.c===s.code&&d.key);
  assert.equal(rows.length,16);
  for(const d of rows){
    assert.ok(d.p>=1&&d.p<=s.pages);
    if(d.delta===null) continue;
    let diff=(+d.now-d.prev);
    let test=d.key==="roe"?diff:diff/Math.abs(+d.prev)*100;
    // Reports use different conventions for negative bases. Preserve the source sign.
    if(+d.prev<0) test=Math.abs(test)*Math.sign(+d.delta);
    assert.ok(Math.abs(test-d.delta)<.031,d.id+" inconsistent columns");
  }
}
assert.equal(QA.ask("格力电器2025年上半年营收").status,"empty");
assert.equal(QA.ask("美的集团的营业收入是多少").status,"empty");
assert.equal(QA.ask("格力电器经营活动产生的现金流量净额同比如何").rows[0].cells.cash.delta,"-83.40");
assert.equal(QA.ask("海信家电财务费用同比多少").rows[0].cells.finance.delta,null);
assert.equal(QA.ask("哪些公司营收增长但经营现金流减少").rows.length,7);
assert.equal(QA.ask("哪些公司营收增长而经营现金流下降").rows.length,7);
assert.equal(QA.ask("哪些公司营收增长，经营现金流也增长").rows[0].name,"盾安环境");
const runs=qs.map((q,i)=>{
  const r=QA.ask(q), [kind,expected,comment,check]=gold[i];
  const ok=!!check(r);
  const grade=ok?(r.status==="insufficient"?"证据不足":"答对"):"未答出";
  return {no:i+1,kind,q,grade,expected,comment,actual:r.answer,
    evidence:r.hits.map(d=>d.id), groups:r.traces};
});
const correct=runs.filter(t=>t.grade==="答对").length;
const insufficient=runs.filter(t=>t.grade==="证据不足").length;
let md="# 10 道题的逐题复核\n\n"+correct+" 题答对，"+insufficient+" 题证据不足，"+(10-correct-insufficient)+" 题未答出。证据不足计入总题数，不列为答对。Q10 含修复后复测，题集用于功能检验，不代表未知问题上的准确率。\n\n";
md+="按公司和指标分别检索，每组展示最终前三块。无明确字段的正文问题展示前五块。编号为证券代码、PDF 页序和字段或段落序号。**粗体**为采用的表格证据。详见 [两路得分及名次](traces.json) 和 [Q10 首轮输出](first-run.json)。\n\n";
for(const x of runs) {
  md+="## Q"+x.no+"　"+x.q+"\n\n**"+x.kind+" · "+x.grade+"**\n\n页面回答　"+x.actual+"\n\n原文复核　"+x.expected+"\n\n分析　"+x.comment+"\n\n";
  md+="| 检索范围 | 请求字段 | 依次召回的块（点击查看 PDF） |\n|---|---|---|\n";
  for(const g of x.groups){
    const ids=g.hits.map(h=>{
      const d=QA.byId.get(h.id),link="["+d.id+"]("+QA.cite(d)+")";
      return d.key&&x.evidence.includes(h.id)?"**"+link+"**":link;
    });
    md+="| "+(g.code?QA.company(g.code).name:"老板电器")+" | "+(g.field==="why"?"变动原因":QA.labels[g.field]||"正文")+" | "+ids.join(" · ")+" |\n";
  }
  md+="\n";
  console.log(x.no,x.grade,x.actual);
}
fs.writeFileSync("evaluation.md",md.trimEnd()+"\n");
fs.writeFileSync("traces.json",JSON.stringify(runs,null,2));
console.log({correct,insufficient,miss:10-correct-insufficient});
