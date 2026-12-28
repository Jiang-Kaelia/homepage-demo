/* The page and the offline benchmark share this retriever and answer engine. */
"use strict";
globalThis.QA = (function (db) {
  const {reports, docs, dim, vocab, post, metrics} = db;
  const unpack = s => new Float32Array(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer);
  const vec = unpack(db.vec), proj = unpack(db.proj), idf = unpack(db.idf);
  const lookup = new Map(vocab.map((w,i)=>[w,i]));
  const byId = new Map(docs.map(d=>[d.id,d]));
  const avg = docs.reduce((sum,d)=>sum+d.len,0)/docs.length;
  const company = code => reports.find(s=>s.code===code);
  const cite = d => company(d.c).url+"#page="+d.p;
  const labels = {rev:"营业收入", profit:"归母净利润", core:"扣非归母净利润", cash:"经营现金流净额",
    why:"经营现金流净额", eps:"基本每股收益", dil:"稀释每股收益", roe:"加权平均净资产收益率",
    asset:"总资产",equity:"归母净资产", rd:"研发投入",fee:"研发费用",cost:"营业成本",
    sales:"销售费用",admin:"管理费用",finance:"财务费用",tax:"所得税费用"};
  const balance = k => ["equity","asset"].includes(k);
  const short = n => (Number(n)/1e8).toFixed(2);
  const value = (d,field="now") => d.unit==="元" ? short(d[field])+" 亿元" : d[field]+d.unit;
  const change = d => d.delta===null ? "不适用" : (+d.delta>0?"+":"")+d.delta+(d.key==="roe"?" 个百分点":"%");
  const formatRaw = (d,f) => {
    const [a,b] = d[f].split(".");
    return a.replace(/\B(?=(\d{3})+(?!\d))/g,",")+(b?"."+b:"")+d.unit;
  };

  function analyze(q) {
    const freq = new Map();
    function add(word) {
      let k = lookup.get(word);
      if (k!==undefined) freq.set(k,(freq.get(k)||0)+1);
    }
    for (const w of q.toLowerCase().match(/[\u4e00-\u9fff]+|[a-z]{2,}/g)||[]) {
      if (/^[a-z]/.test(w)) add(w);
      else for (let i=0;i<w.length-1;i++) add(w.slice(i,i+2));
    }
    return freq;
  }

  function search(query, codes, field=null, limit=3) {
    const terms = analyze(query), v = new Float64Array(dim);
    const score = new Float64Array(docs.length);
    const k1=1.5, b=.75;
    for (const [k,f] of terms) {
      const p = post[k], df = p.length/2;
      const weight = Math.log(1+(docs.length-df+.5)/(df+.5));
      for (let j=0;j<p.length;j+=2) {
        const i=p[j], tf=p[j+1];
        score[i] += weight*tf*(k1+1)/(tf+k1*(1-b+b*docs[i].len/avg));
      }
      if (k<db.m) {
        const w=Math.log1p(f)*idf[k];
        for (let j=0;j<dim;j++) v[j]+=proj[k*dim+j]*w;
      }
    }
    const norm=Math.hypot(...v)||1, pool=[];
    for (let i=0;i<docs.length;i++) {
      const d=docs[i];
      if (!codes.includes(d.c)) continue;
      let cos=0;
      for(let j=0;j<dim;j++) cos+=vec[i*dim+j]*v[j];
      pool.push({id:d.id, bm:score[i], cos:cos/norm, rrf:0});
    }
    // Reciprocal rank fusion of the two independent top-40 lists.
    for(const [col,rank] of [["bm","br"],["cos","vr"]]){
      pool.filter(o=>o[col]>1e-6).sort((a,b)=>b[col]-a[col]).slice(0,40)
        .forEach((o,i)=>{o[rank]=i+1; o.rrf+=1/(60+i+1);});
    }
    return pool.filter(o=>o.rrf>0).map(o=>{
      const d=byId.get(o.id);
      const boost=field && d.key===field ? .016 : 0;
      return {...o,score:o.rrf+boost};
    }).sort((a,b)=>b.score-a.score).slice(0,limit);
  }

  const aliases = ["格力","海信","盾安","苏泊尔","三花","九阳","老板","万和","美大","新宝","小熊"];
  function intent(q) {
    const keys=[];
    const add=k=>{if(!keys.includes(k))keys.push(k);};
    const why=/为什么|原因|为何|怎么回事|解释|主因/.test(q);
    const ratio=q.match(/(销售费用|管理费用|财务费用|研发投入|研发费用)率/);
    if (/营收|营业收入|销售收入|增收/.test(q)||ratio) add("rev");
    if (/扣非|非经常性/.test(q)) add("core");
    let residual=q.replace(/扣非(?:后的?)?(?:归母)?(?:净利润|净利|利润)?|扣除非经常性损益的净利润/g,"");
    if (/净利|归母利润|增收不增利|归属.*利润/.test(residual)) add("profit");
    if (/现金流|现金净额|经营活动产生的现金/.test(q)) add("cash");
    if (/稀释|摊薄/.test(q)) add("dil");
    if (/基本每股|eps/i.test(q)||(/每股收益|每股盈利/.test(q)&&!keys.includes("dil"))) add("eps");
    if (/净资产收益率|净资产回报率|roe/i.test(q)) add("roe");
    if (/资产总额|总资产/.test(q)) add("asset");
    if (/净资产(?!收|回)|股东权益/.test(q)) add("equity");
    for (const k of ["rd","fee","cost","sales","admin","finance","tax"])
      if (q.includes(labels[k])) add(k);
    if (/研发支出/.test(q)) add("rd");
    if (why && keys.includes("cash")) add("why");
    const filters = [];
    if (/增收不增利/.test(q)) filters.push(["rev",1],["profit",-1]);
    else for(const k of keys){
      const re=({rev:/增收|(?:营收|营业收入|销售收入)([^，、；。？和]{0,10})/,
        profit:/(?:归母)?净利(?:润)?([^，、；。？和]{0,10})/,
        cash:/现金流(?:量)?(?:净额)?([^，、；。？和]{0,10})/})[k];
      if(!re) continue;
      const matched=q.match(re);
      if(!matched) continue;
      const part=matched[0].match(/下降|下滑|减少|负增长|下跌|降低|缩水|增长|增加|上升|改善|增收/)?.[0]||"";
      if(/下降|下滑|减少|负增长|下跌|降低|缩水/.test(part)) filters.push([k,-1]);
      else if (/增长|增加|上升|改善|增收/.test(part)) filters.push([k,1]);
    }
    const top = q.match(/前\s*([一二三四五六七八九十]|\d+)|top\s*(\d+)/i);
    const n = top ? +top[1]||+top[2]||"〇一二三四五六七八九十".indexOf(top[1]) :
      /最高|最低|最大|最小|最多|最少|最快|第一|居首/.test(q)?1:0;
    const ascending=/最低|最小|最少|降幅|跌幅|下滑幅度|从低到高/.test(q);
    const growth=/增速|增幅|降幅|跌幅|增长率|同比|增长最快|下滑幅度/.test(q);
    return {keys,why,filters,n,ascending,growth,ratio:ratio?.[1]};
  }

  function ask(question) {
    const q=question.trim().replace(/\s+/g,"");
    const selected=reports.filter((s,i)=>q.includes(s.name)||q.includes(s.code)||q.includes(aliases[i]));
    const chosen=selected.length?selected:reports;
    const scope=chosen.map(s=>s.code), traces=[];
    const result={question,scope,traces,rows:[],keys:[],hits:[],status:"empty",answer:""};
    const finish=(answer,status="empty")=>Object.assign(result,{answer,status});
    if(!q) return finish("请先输入问题。");
    if(/20(?!24)\d{2}|全年|下半年|一季度|三季度|四季度|预测|明年|年报(?!告)/.test(q.replace(/半年报/g,"中报")))
      return finish("本库只收录 2024 年半年报，暂不支持该期间或预测。");
    if(!selected.length&&!/样本|公司中|哪些|哪家|哪几|各家|全体|排名|比较|前[一二三四五六七八九十0-9]|最高|最低|最大|最小|11家|全部|所有/.test(q))
      return finish("请指定样本公司或使用“全部公司”查询。可输入证券简称或六位股票代码。");
    const spec=intent(q);
    const {keys,why,n,ascending,growth,ratio}=spec;
    const clean=selected.reduce((t,s)=>t.replace(s.code,"").replace(s.name,"").replace(aliases[reports.indexOf(s)],""),q);
    if(!keys.length || /分地区|分产品|海外|境外|国内|分部|渠道|毛利率|净利率|母公司报表|人均/.test(q)) {
      const hits=search(clean,scope,null,5);
      traces.push({query:clean,field:null,hits});
      result.hits=hits.filter(o=>o.bm>0).map(x=>byId.get(x.id));
      return result.hits.length?finish("找到了相关段落，但没有可直接核对的结构化答案。请查看下方原文页。","locate"):
        finish("没有足够的证据。请尝试更具体的指标或公司。");
    }
    result.keys=keys.filter(k=>k!=="why");
    const all=[];
    for (const s of chosen) {
      const cells={};
      for (const key of keys) {
        const query=metrics[key][0]+" "+labels[key]+(key==="why"?" 变动原因 为什么":"")+" "+clean;
        const hits=search(query,[s.code],key);
        traces.push({code:s.code,field:key,query,hits});
        const row=hits.map(h=>byId.get(h.id)).find(d=>d.key===key);
        if(row) cells[key]=row;
      }
      all.push({...s,cells});
    }
    result.hits=all.flatMap(r=>Object.values(r.cells));
    let rows=all.filter(r=>keys.every(k=>r.cells[k]));
    if(rows.length!==all.length) {
      result.rows=rows;
      const missing=all.filter(r=>!rows.includes(r)).map(s=>s.name).join("、");
      return finish(missing+"缺少同口径的表格行，未对不完整的样本作整体判断。研发投入与研发费用分别列示。","partial");
    }
    if (ratio) {
      const key=result.keys.find(k=>labels[k]===ratio);
      for(const row of rows){
        const c=row.cells;
        const now=100*c[key].now/c.rev.now, prev=100*c[key].prev/c.rev.prev;
        row.rate={now,prev,diff:now-prev};
      }
    }
    const multi=chosen.length>1;
    if (multi && spec.filters.length && (!n || spec.filters.length>1))
      rows=rows.filter(r=>spec.filters.every(([k,dir])=>r.cells[k].delta!==null&&+r.cells[k].delta*dir>0));
    const first=result.keys[0], rankBy=growth?"delta":"now";
    if(multi) {
      if(n&&growth&&rows.some(r=>r.cells[first].delta===null))
        return finish("部分公司将同比值标为不适用，无法给出完整排名。","partial");
      const val=r=>ratio?r.rate[growth?"diff":"now"]:+r.cells[first][rankBy];
      rows.sort((a,b)=>(ascending?1:-1)*(val(a)-val(b)));
      if(n) rows=rows.slice(0,n);
    }
    result.rows=rows;
    if(!rows.length) return finish("样本中没有满足筛选条件的公司。","ok");
    const names=rows.map(r=>r.name).join("、");
    if(multi) {
      if(n) return finish((ratio?ratio+"率":labels[first])+(growth?"同比变动":"")+
        (ascending?"从低到高":"从高到低")+"，前 "+rows.length+" 家为"+names+"。","ok");
      if(spec.filters.length) return finish("共 "+rows.length+" 家符合条件，分别是"+names+"。","ok");
      return finish("已按"+(ratio?ratio+"率":labels[first])+(growth?"同比变动":"")+"从高到低列出 "+rows.length+" 家公司。","ok");
    }
    const {name,cells,rate}=rows[0];
    if(ratio) return finish(name+ratio+"率为 "+rate.now.toFixed(2)+"%，上年同期为 "+rate.prev.toFixed(2)+
      "%，变动 "+(rate.diff>0?"+":"")+rate.diff.toFixed(2)+" 个百分点。计算口径为"+ratio+" ÷ 营业收入。","ok");
    const msg=result.keys.map(k=>{
      const d=cells[k];
      if(k==="cash") return "经营现金流净额由上年同期的 "+value(d,"prev")+" 变为 "+value(d)+"，同比 "+change(d);
      return (balance(k)?"期末":"")+labels[k]+"为 "+value(d)+"，"+(balance(k)?"较上年末":"同比")+" "+change(d);
    }).join("，");
    if(why&&cells.why){
      const reason=cells.why.cause;
      return finish(name+msg+"。"+(reason?"公司披露的原因是"+reason.replace(/^主要[系是]/,"").replace(/所致$/,"")+"。":
        "管理层讨论表的变动原因栏为空，无法从该行判断原因。"),reason?"ok":"insufficient");
    }
    return finish(name+msg+"。"+(why?"该指标暂未提取原因，请核对原文。":""),why?"partial":"ok");
  }
  return {ask,search,byId,labels,value,formatRaw,change,cite,balance,company};
})(globalThis.REPORTS);
