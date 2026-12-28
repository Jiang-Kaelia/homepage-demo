/* Shared interactive canvas. Both the on-screen interface and the PNG export
   draw the same live result. Hotspots are native links and buttons in index.html. */
"use strict";
globalThis.paintPage = function(canvas,r,scale=1){
  const {reports,docs,sections}=REPORTS, {labels,company,value,change,cite,balance}=QA;
  const multi=r.scope.length>1, rows=r.rows, keys=r.keys;
  const W=1360, H=Math.max(910, (multi?674+rows.length*48:680+keys.length*75));
  canvas.width=W*scale;canvas.height=H*scale;
  const c=canvas.getContext("2d"); c.scale(scale,scale);
  const ink="#102f34", text="#29464c", mid="#536d72", weak="#687e80", teal="#006c61",
    bg="#f3f6f5", line="#dce5e3", pale="#e5f4ee", white="#ffffff", loss="#b84c32", gain="#087463";
  const zones=[];
  const area=(x,y,w,h,action,label)=>zones.push({x,y,w,h,action,label});
  function box(x,y,w,h,rad=0,fill=white,stroke=null){
    c.beginPath();c.roundRect(x,y,w,h,rad);c.fillStyle=fill;c.fill();
    if(stroke){c.lineWidth=1;c.strokeStyle=stroke;c.stroke();}
  }
  function ln(x,y,a,b,color=line,size=1){
    c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
  }
  function font(size,bold=false){
    c.font=(bold?"bold ":"")+size+'px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
  }
  function tx(t,x,y,size=15,color=text,bold=false,align="left",max=1500){
    c.textBaseline="middle";c.textAlign=align;c.fillStyle=color;font(size,bold);
    c.fillText(String(t),x,y,max);
  }
  function wrap(s,x,y,w,size,lead,color=text,bold=false){
    let buf="";font(size,bold);
    for(const ch of s){
      if(c.measureText(buf+ch).width>w&&!/[。）、，%]/.test(ch)){tx(buf,x,y,size,color,bold);buf="";y+=lead;}
      buf+=ch;
    }
    tx(buf,x,y,size,color,bold);return y+lead;
  }
  function arrow(x,y,color){
    ln(x-5,y+5,x+5,y-5,color,1.7);ln(x-4,y-5,x+5,y-5,color,1.7);ln(x+5,y-5,x+5,y+4,color,1.7);
  }
  function disc(x,y,rad,color){c.fillStyle=color;c.beginPath();c.arc(x,y,rad,0,Math.PI*2);c.fill();}
  function pdf(d,x,y){
    tx("P. "+d.p,x,y,14,teal,true);arrow(x+57,y,teal);
    area(x-7,y-19,82,38,cite(d),company(d.c).name+" PDF 第 "+d.p+" 页");
  }
  const num=n=>n.toLocaleString("en-US");
  const top=315;
  box(0,0,W,H,0,bg);box(0,0,W,73,0,white);ln(0,73,W,73);
  box(64,18,37,37,10,teal);
  [9,16,23].forEach((v,i)=>box(72+i*8,48-v,5,v,1.5,i===2?"#a7ead3":white));
  tx("财报检索室",114,37,21,ink,true);
  ln(261,25,261,49,line);
  tx("财报问答",298,37,16,teal,true);box(297,70,68,3,1,teal);
  tx("原文目录",408,37,16,mid);area(395,13,94,47,"library","浏览 11 份报告");
  tx("召回记录",517,37,16,mid);area(504,13,94,47,"trace","查看当前问题的召回记录");
  disc(1122,37,4,gain);tx("本地索引已就绪",1136,37,14,mid);
  ln(1256,25,1256,49);ln(1278,30,1278,42,teal,1.7);ln(1272,36,1278,42,teal,1.7);
  ln(1278,42,1284,36,teal,1.7);ln(1270,46,1286,46,teal,1.7);
  area(1261,15,39,45,"png","保存当前页面截图");
  tx("家电及零部件行业",64,126,32,ink,true);
  box(354,109,133,34,7,"#deebe7");tx("2024 年半年报",420,126,15,teal,true,"center");
  tx(reports.length+" 家公司     /     "+num(reports.reduce((n,x)=>n+x.pages,0))+" 页原文     /     "+num(docs.length)+" 个检索块",1294,128,16,mid,false,"right");
  box(64,171,1232,74,14,white,"#a6c4bd");
  c.strokeStyle=teal;c.lineWidth=2.2;c.beginPath();c.arc(98,206,9,0,Math.PI*2);c.stroke();ln(105,213,112,220,teal,2.2);
  tx(r.question,132,208,20,ink,false,"left",965);
  area(124,181,1007,54,"input","编辑财报问题");
  box(1145,182,140,52,10,teal);tx("提问",1180,208,18,white,true);
  ln(1235,208,1254,208,white,2);ln(1247,201,1254,208,white,2);ln(1247,215,1254,208,white,2);
  area(1145,182,140,52,"ask","提问");
  tx("试一试",66,273,14,weak);
  let cx=144;
  for (const [k,s] of [[4,"小熊电器的现金流"],[8,"哪些公司增收不增利？"],[7,"营收前三名"],[3,"老板电器的销售费用率"]]){
    font(14);let w=c.measureText(s).width;
    tx(s,cx,273,14,teal);area(cx-5,255,w+12,35,"q"+k,s);cx+=w+20;ln(cx,266,cx,280,"#c8d6d2");cx+=20;
  }
  tx("全部示例  +",cx,273,14,mid);area(cx-6,256,110,35,"examples","全部示例");
  const mainH=H-386;
  box(64,top,796,mainH,16,white,line);
  box(884,top,412,mainH,16,white,line);
  box(94,343,4,20,2,teal);
  tx(multi?"跨公司比较":"查询结果",110,353,19,ink,true);
  tx(multi?r.scope.length+" 家公司参与比较":company(r.scope[0]).name+"    "+r.scope[0],829,353,15,mid,false,"right");
  ln(94,384,830,384);
  const clue = r.hits.filter(d=>d.key);
  const chosen = rows.flatMap(row=>Object.values(row.cells));
  const src = (chosen.length?chosen:r.hits).filter((d,i,a)=>a.findIndex(v=>d.p===v.p&&d.c===v.c)===i);
  tx("原文依据",914,353,19,ink,true);
  tx("点击页码查看 PDF",1266,354,13,mid,false,"right");
  ln(914,384,1266,384);
  if(multi&&rows.length){
    const more=keys.length>2;
    const shown=keys.slice(0,2);
    const one=shown.length===1;
    tx(rows.length+" 家",94,426,28,teal,true);
    const subtitle= r.answer.includes("符合条件")? "符合筛选条件": r.answer.split("，")[0];
    tx(subtitle,188,428,18,ink,true,"left",590);
    box(93,462,737,42,6,"#f1f6f4");
    tx("公司",110,483,14,mid,true);
    const cols=one?[455,653]:[461,653];
    const trend=!one;
    const heads=one?[labels[shown[0]],balance(shown[0])?"较上年末":"同比变动"]:shown.map(k=>labels[k]+(balance(k)?"变动":"同比"));
    if(rows[0].rate) heads.splice(0,2,"本期费用率","较上年同期");
    heads.forEach((s,i)=>tx(s,cols[i],483,14,mid,true,"right",194));
    tx("原文",765,483,14,mid,true,"center");
    rows.forEach((row,i)=>{
      const y=528+i*48;
      tx(row.name,110,y,16,ink,true);tx(row.code,215,y,13,weak);
      const d=row.cells[shown[0]], e=one?d:row.cells[shown[1]];
      const f=row.rate;
      tx(f?f.now.toFixed(2)+"%":trend?change(d):value(d),cols[0],y,16,trend&&!f?(+d.delta<0?loss:gain):ink,true,"right");
      tx(f?f.diff.toFixed(2)+" 个百分点":change(e),cols[1],y,16,(f?f.diff:+e.delta)<0?loss:gain,true,"right");
      pdf(d,735,y);
      if(i<rows.length-1)ln(98,y+24,825,y+24);
    });
    tx(more?"仅展示前两列，全部指标见明细。":"所有同比变动均按报告披露口径列示。",97,H-103,13,mid);
    tx("查看全部明细  →",826,H-103,14,teal,true,"right");area(666,H-122,164,38,"audit","全部计算明细");
    let yy=405;
    for(const [i,row] of rows.slice(0,Math.floor((mainH-155)/91)).entries()){
      const d=row.cells[shown[0]], e=one?null:row.cells[shown[1]];
      tx(row.name,913,yy+12,16,ink,true);
      tx("第"+(d.section===2?"二":"三")+"节",1012,yy+12,14,mid);
      pdf(d,1200,yy+12);
      const item=k=>labels[k]+" "+value(row.cells[k]);
      tx(item(shown[0])+(e?"　"+item(shown[1]):"　"+change(d)),914,yy+47,14,text,false,"left",348);
      ln(915,yy+75,1265,yy+75);yy+=91;
    }
    tx("核查全部 "+clue.length+" 条表格证据  →",914,H-104,15,teal,true);
    area(906,H-125,335,40,"audit","核查全部表格证据");
  }else{
    const last=wrap(r.answer,94,421,726,19,33,ink,true);
    const a=rows[0],d=a?.cells[keys[0]];
    if(d&&keys.length===1){
      const y=last+12;
      tx(labels[d.key]+"  ·  "+(d.unit==="元"?"亿元":d.unit),95,y+8,15,mid);
      const a1=+d.prev,a2=+d.now,max=Math.max(0,a1,a2),min=Math.min(0,a1,a2);
      const zero=307+(-min)/(max-min||1)*457;
      const bar=(v,h,tag,color)=>{
        const w=v/(max-min||1)*457;
        tx(tag,98,h,15,text);
        box(Math.min(zero,zero+w),h-13,Math.max(.5,Math.abs(w)),26,4,color);
        tx(d.unit==="元"?shortNum(v):String(v),zero+w+(w<0?-10:10),h,16,ink,true,w<0?"right":"left");
      };
      function shortNum(n){return (n/1e8).toFixed(2);}
      bar(a1,y+67,balance(d.key)?"上年末":"上年同期","#88aea8");
      bar(a2,y+126,balance(d.key)?"本期末":"本报告期",a2<0?"#c86b51":teal);
      ln(zero,y+37,zero,y+156,"#6b8986",1.4);tx("0",zero,y+174,13,mid,false,"center");
      const cap=H-158;
      box(94,cap,735,59,8,"#f1f6f4");
      tx(balance(d.key)?"较上年末":"同比变动",113,cap+30,15,mid);
      tx(change(d),207,cap+30,19,+d.delta<0?loss:gain,true);
      tx("查看原始数值  →",810,cap+30,14,teal,true,"right");
      area(660,cap,162,59,"audit","原始数值");
    }else if(d){
      const y=last+26;
      ["指标","本期","上期","变动"].forEach((s,i)=>tx(s,[96,470,645,827][i],y,14,mid,true,i?"right":"left"));
      keys.forEach((k,i)=>{
        let v=a.cells[k],yy=y+52+i*46;ln(94,yy-24,830,yy-24);
        tx(labels[k],96,yy,15,ink,true);tx(value(v),470,yy,15,text,false,"right");
        tx(value(v,"prev"),645,yy,15,text,false,"right");tx(change(v),827,yy,15,teal,true,"right");
      });
      tx("查看原始数值  →",825,H-110,15,teal,true,"right");area(668,H-135,160,46,"audit","全部明细");
    }else{
      tx("可查询的内容",95,last+40,17,ink,true);
      ["营业收入、归母净利润、扣非归母净利润、经营现金流及变动原因",
       "总资产、归母净资产、基本与稀释每股收益、加权平均净资产收益率",
       "营业成本、销售费用率、管理费用、财务费用、研发投入等",
       "也可指定多家公司，按金额或增幅比较。"].forEach((t,i)=>tx(t,96,last+88+i*40,16,mid));
    }
    let y=416;
    for(const [i,d] of src.slice(0,2).entries()){
      const isText=!d.key;
      box(914,y-12,27,25,5,pale);tx(String(i+1).padStart(2,"0"),927,y+1,13,teal,true,"center");
      tx(company(d.c).name+"  ·  2024 年半年报",951,y+1,15,ink,true);
      pdf(d,1201,y+1);
      tx("第"+("〇一二三四五六七八九十"[d.section])+"节   "+sections[d.section],914,y+39,14,mid);
      if(isText) tx("检索命中正文，点击页码核对。",914,y+78,15,text);
      else if(d.key==="why") wrap(d.cause?d.cause+"。":"表中未填写变动原因。",914,y+77,345,15,26,text);
      else{
        tx(labels[d.key],914,y+75,15,ink,true);
        tx((balance(d.key)?"期末":"本期")+"  "+QA.formatRaw(d,"now"),914,y+104,14,text);
        tx((balance(d.key)?"上年末":"上年同期")+"  "+QA.formatRaw(d,"prev"),914,y+130,14,text);
      }
      if(i===0)ln(914,y+160,1266,y+160);
      y+=192;
    }
    if(!src.length) wrap("查到数据后，这里会列出报告名称、章节和 PDF 页码。",915,427,340,16,28,mid);
    tx("查看召回过程  →",914,H-108,15,teal,true);area(910,H-131,345,44,"trace","检索过程");
  }
  tx("数据来源   巨潮资讯网  ·  2024 年半年度报告全文",65,H-36,14,mid);
  tx("BM25  +  64 维 LSA 向量    /    RRF 融合排序",1294,H-36,14,mid,false,"right");
  return {zones,W,H};
};
