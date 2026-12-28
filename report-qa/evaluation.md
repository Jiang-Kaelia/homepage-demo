# 10 道题的逐题复核

8 题答对，1 题证据不足，1 题未答出。证据不足计入总题数，不列为答对。Q10 含修复后复测，题集用于功能检验，不代表未知问题上的准确率。

按公司和指标分别检索，每组展示最终前三块。无明确字段的正文问题展示前五块。编号为证券代码、PDF 页序和字段或段落序号。**粗体**为采用的表格证据。详见 [两路得分及名次](traces.json) 和 [Q10 首轮输出](first-run.json)。

## Q1　格力电器2024年上半年营收多少，同比增长多少？

**单项取数 · 答对**

页面回答　格力电器营业收入为 997.83 亿元，同比 +0.55%。

原文复核　99,783,116,496.59 元，+0.55%（格力电器 p.7）

分析　取营业收入，未混入营业总收入。

| 检索范围 | 请求字段 | 依次召回的块（点击查看 PDF） |
|---|---|---|
| 格力电器 | 营业收入 | **[000651-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=7)** · [000651-010-t01](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=10) · [000651-021-t01](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=21) |

## Q2　九阳股份的归母净利润和扣非归母净利润分别是多少？

**近义指标 · 答对**

页面回答　九阳股份扣非归母净利润为 2.11 亿元，同比 -6.56%，归母净利润为 1.75 亿元，同比 -29.04%。

原文复核　归母 175,392,648.58 元，扣非归母 211,300,336.32 元（九阳股份 p.7）

分析　按两条不同表格行取值，未混淆归母和扣非。

| 检索范围 | 请求字段 | 依次召回的块（点击查看 PDF） |
|---|---|---|
| 九阳股份 | 扣非归母净利润 | **[002242-007-core](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=7)** · **[002242-007-profit](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=7)** · [002242-007-t01](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=7) |
| 九阳股份 | 归母净利润 | **[002242-007-profit](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=7)** · **[002242-007-core](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=7)** · [002242-007-equity](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=7) |

## Q3　000921期末归母净资产是多少，较上年末如何变化？

**时点口径 · 答对**

页面回答　海信家电期末归母净资产为 141.62 亿元，较上年末 +4.28%。

原文复核　14,161,666,912.48 元，较上年末 +4.28%（海信家电 PDF p.8，印刷页 7）

分析　识别证券代码、上年末和 PDF 页序。

| 检索范围 | 请求字段 | 依次召回的块（点击查看 PDF） |
|---|---|---|
| 海信家电 | 归母净资产 | **[000921-008-equity](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=8)** · [000921-008-profit](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=8) · [000921-008-core](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=8) |

## Q4　老板电器的销售费用率同比变动多少个百分点？

**跨表计算 · 答对**

页面回答　老板电器销售费用率为 25.16%，上年同期为 27.58%，变动 -2.42 个百分点。计算口径为销售费用 ÷ 营业收入。

原文复核　本期 1,189,754,400.18 ÷ 4,729,354,071.80，上期 1,360,821,373.41 ÷ 4,934,869,800.15。由 27.58% 降至 25.16%，下降 2.42 个百分点（老板电器 pp.7、12）

分析　用原始元值分别相除再求差，最后四舍五入。

| 检索范围 | 请求字段 | 依次召回的块（点击查看 PDF） |
|---|---|---|
| 老板电器 | 营业收入 | **[002508-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=7)** · [002508-012-t01](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=12) · [002508-040-t01](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=40) |
| 老板电器 | 销售费用 | **[002508-012-sales](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=12)** · [002508-040-t01](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=40) · [002508-012-t01](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=12) |

## Q5　小熊电器的经营现金流为什么由正转负？

**原因提取 · 答对**

页面回答　小熊电器经营现金流净额由上年同期的 2.22 亿元 变为 -1.68 亿元，同比 -175.75%。公司披露的原因是本期银行承兑汇票到期。

原文复核　由 222,310,837.70 元转至 −168,391,244.29 元，公司解释为银行承兑汇票到期（小熊电器 pp.7、15）

分析　数字和公司披露的解释分别引证，不把解释外推为因果检验。

| 检索范围 | 请求字段 | 依次召回的块（点击查看 PDF） |
|---|---|---|
| 小熊电器 | 经营现金流净额 | **[002959-007-cash](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=7)** · **[002959-015-why](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=15)** · [002959-057-t05](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=57) |
| 小熊电器 | 变动原因 | **[002959-015-why](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=15)** · **[002959-007-cash](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=7)** · [002959-057-t05](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=57) |

## Q6　苏泊尔的经营现金流为什么下降？

**证据不足 · 证据不足**

页面回答　苏泊尔经营现金流净额由上年同期的 5.55 亿元 变为 5.49 亿元，同比 -1.17%。管理层讨论表的变动原因栏为空，无法从该行判断原因。

原文复核　同比 −1.17%，管理层讨论表没有填写该行原因（苏泊尔 pp.7、12）。无法据此确定原因。

分析　仅回答变化，未给出原因。下一行定期存款和理财对应投资现金流，不能移用。未记为答对。

| 检索范围 | 请求字段 | 依次召回的块（点击查看 PDF） |
|---|---|---|
| 苏泊尔 | 经营现金流净额 | **[002032-007-cash](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=7)** · **[002032-012-why](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=12)** · [002032-048-t02](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=48) |
| 苏泊尔 | 变动原因 | **[002032-012-why](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=12)** · **[002032-007-cash](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=7)** · [002032-048-t02](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=48) |

## Q7　老板电器用什么指标评估用户口碑？

**正文理解 · 未答出**

页面回答　找到了相关段落，但没有可直接核对的结构化答案。请查看下方原文页。

原文复核　用户体验净推荐值（NPS），见老板电器 p.11。

分析　命中相关页，系统只返回段落位置。正文没有进入表格字段抽取，未生成指标名称。

| 检索范围 | 请求字段 | 依次召回的块（点击查看 PDF） |
|---|---|---|
| 老板电器 | 正文 | [002508-011-t03](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=11) · [002508-011-t02](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=11) · [002508-010-t02](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=10) · [002508-011-t01](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=11) · [002508-010-t03](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=10) |

## Q8　11家公司的营业收入排在前三的是谁？

**全景排名 · 答对**

页面回答　营业收入从高到低，前 3 家为格力电器、海信家电、三花智控。

原文复核　格力电器、海信家电、三花智控，依次为 997.83、486.42、136.76 亿元。

分析　11 家分别召回；按营业收入原值排序，展示前三。

| 检索范围 | 请求字段 | 依次召回的块（点击查看 PDF） |
|---|---|---|
| 格力电器 | 营业收入 | **[000651-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=7)** · [000651-021-t03](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=21) · [000651-021-t01](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=21) |
| 海信家电 | 营业收入 | **[000921-008-rev](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=8)** · [000921-023-t03](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=23) · [000921-024-t01](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=24) |
| 盾安环境 | 营业收入 | **[002011-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-28/1221004317.PDF#page=7)** · [002011-012-t03](https://static.cninfo.com.cn/finalpage/2024-08-28/1221004317.PDF#page=12) · [002011-196-t02](https://static.cninfo.com.cn/finalpage/2024-08-28/1221004317.PDF#page=196) |
| 苏泊尔 | 营业收入 | **[002032-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=7)** · [002032-012-t02](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=12) · [002032-012-t04](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=12) |
| 三花智控 | 营业收入 | **[002050-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-30/1221055932.PDF#page=7)** · [002050-012-t01](https://static.cninfo.com.cn/finalpage/2024-08-30/1221055932.PDF#page=12) · [002050-011-t04](https://static.cninfo.com.cn/finalpage/2024-08-30/1221055932.PDF#page=11) |
| 九阳股份 | 营业收入 | **[002242-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=7)** · [002242-103-t02](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=103) · [002242-138-t01](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=138) |
| 老板电器 | 营业收入 | **[002508-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=7)** · [002508-013-t01](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=13) · [002508-013-t05](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=13) |
| 万和电气 | 营业收入 | **[002543-008-rev](https://static.cninfo.com.cn/finalpage/2024-08-24/1220962496.PDF#page=8)** · [002543-147-t03](https://static.cninfo.com.cn/finalpage/2024-08-24/1220962496.PDF#page=147) · [002543-118-t03](https://static.cninfo.com.cn/finalpage/2024-08-24/1220962496.PDF#page=118) |
| 浙江美大 | 营业收入 | **[002677-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-30/1221045218.PDF#page=7)** · [002677-020-t03](https://static.cninfo.com.cn/finalpage/2024-08-30/1221045218.PDF#page=20) · [002677-158-t01](https://static.cninfo.com.cn/finalpage/2024-08-30/1221045218.PDF#page=158) |
| 新宝股份 | 营业收入 | **[002705-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-28/1221000253.PDF#page=7)** · [002705-014-t01](https://static.cninfo.com.cn/finalpage/2024-08-28/1221000253.PDF#page=14) · [002705-125-t01](https://static.cninfo.com.cn/finalpage/2024-08-28/1221000253.PDF#page=125) |
| 小熊电器 | 营业收入 | **[002959-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=7)** · [002959-016-t01](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=16) · [002959-111-t03](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=111) |

## Q9　样本中哪些公司增收不增利？

**全景筛选 · 答对**

页面回答　共 2 家符合条件，分别是九阳股份、万和电气。

原文复核　九阳股份（+1.60%、−29.04%）和万和电气（+24.16%、−14.15%）。

分析　营业收入同比大于零、归母净利润同比小于零。若换成扣非，万和电气不再入选。

| 检索范围 | 请求字段 | 依次召回的块（点击查看 PDF） |
|---|---|---|
| 格力电器 | 营业收入 | **[000651-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=7)** · [000651-021-t03](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=21) · [000651-021-t01](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=21) |
| 格力电器 | 归母净利润 | **[000651-007-profit](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=7)** · [000651-007-core](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=7) · [000651-007-equity](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=7) |
| 海信家电 | 营业收入 | **[000921-008-rev](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=8)** · [000921-024-t01](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=24) · [000921-023-t03](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=23) |
| 海信家电 | 归母净利润 | **[000921-008-profit](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=8)** · [000921-008-core](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=8) · [000921-008-equity](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=8) |
| 盾安环境 | 营业收入 | **[002011-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-28/1221004317.PDF#page=7)** · [002011-012-t03](https://static.cninfo.com.cn/finalpage/2024-08-28/1221004317.PDF#page=12) · [002011-196-t02](https://static.cninfo.com.cn/finalpage/2024-08-28/1221004317.PDF#page=196) |
| 盾安环境 | 归母净利润 | **[002011-007-profit](https://static.cninfo.com.cn/finalpage/2024-08-28/1221004317.PDF#page=7)** · [002011-007-core](https://static.cninfo.com.cn/finalpage/2024-08-28/1221004317.PDF#page=7) · [002011-007-equity](https://static.cninfo.com.cn/finalpage/2024-08-28/1221004317.PDF#page=7) |
| 苏泊尔 | 营业收入 | **[002032-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=7)** · [002032-012-t02](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=12) · [002032-012-t04](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=12) |
| 苏泊尔 | 归母净利润 | **[002032-007-profit](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=7)** · [002032-007-core](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=7) · [002032-007-equity](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=7) |
| 三花智控 | 营业收入 | **[002050-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-30/1221055932.PDF#page=7)** · [002050-012-t01](https://static.cninfo.com.cn/finalpage/2024-08-30/1221055932.PDF#page=12) · [002050-011-t04](https://static.cninfo.com.cn/finalpage/2024-08-30/1221055932.PDF#page=11) |
| 三花智控 | 归母净利润 | **[002050-007-profit](https://static.cninfo.com.cn/finalpage/2024-08-30/1221055932.PDF#page=7)** · [002050-007-core](https://static.cninfo.com.cn/finalpage/2024-08-30/1221055932.PDF#page=7) · [002050-007-equity](https://static.cninfo.com.cn/finalpage/2024-08-30/1221055932.PDF#page=7) |
| 九阳股份 | 营业收入 | **[002242-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=7)** · [002242-103-t02](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=103) · [002242-138-t01](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=138) |
| 九阳股份 | 归母净利润 | **[002242-007-profit](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=7)** · [002242-007-core](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=7) · [002242-007-equity](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=7) |
| 老板电器 | 营业收入 | **[002508-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=7)** · [002508-013-t01](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=13) · [002508-013-t05](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=13) |
| 老板电器 | 归母净利润 | **[002508-007-profit](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=7)** · [002508-007-core](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=7) · [002508-007-equity](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=7) |
| 万和电气 | 营业收入 | **[002543-008-rev](https://static.cninfo.com.cn/finalpage/2024-08-24/1220962496.PDF#page=8)** · [002543-147-t03](https://static.cninfo.com.cn/finalpage/2024-08-24/1220962496.PDF#page=147) · [002543-118-t03](https://static.cninfo.com.cn/finalpage/2024-08-24/1220962496.PDF#page=118) |
| 万和电气 | 归母净利润 | **[002543-008-profit](https://static.cninfo.com.cn/finalpage/2024-08-24/1220962496.PDF#page=8)** · [002543-008-core](https://static.cninfo.com.cn/finalpage/2024-08-24/1220962496.PDF#page=8) · [002543-008-equity](https://static.cninfo.com.cn/finalpage/2024-08-24/1220962496.PDF#page=8) |
| 浙江美大 | 营业收入 | **[002677-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-30/1221045218.PDF#page=7)** · [002677-020-t03](https://static.cninfo.com.cn/finalpage/2024-08-30/1221045218.PDF#page=20) · [002677-158-t01](https://static.cninfo.com.cn/finalpage/2024-08-30/1221045218.PDF#page=158) |
| 浙江美大 | 归母净利润 | **[002677-007-profit](https://static.cninfo.com.cn/finalpage/2024-08-30/1221045218.PDF#page=7)** · [002677-007-core](https://static.cninfo.com.cn/finalpage/2024-08-30/1221045218.PDF#page=7) · [002677-007-equity](https://static.cninfo.com.cn/finalpage/2024-08-30/1221045218.PDF#page=7) |
| 新宝股份 | 营业收入 | **[002705-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-28/1221000253.PDF#page=7)** · [002705-014-t01](https://static.cninfo.com.cn/finalpage/2024-08-28/1221000253.PDF#page=14) · [002705-125-t01](https://static.cninfo.com.cn/finalpage/2024-08-28/1221000253.PDF#page=125) |
| 新宝股份 | 归母净利润 | **[002705-007-profit](https://static.cninfo.com.cn/finalpage/2024-08-28/1221000253.PDF#page=7)** · [002705-007-equity](https://static.cninfo.com.cn/finalpage/2024-08-28/1221000253.PDF#page=7) · [002705-007-core](https://static.cninfo.com.cn/finalpage/2024-08-28/1221000253.PDF#page=7) |
| 小熊电器 | 营业收入 | **[002959-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=7)** · [002959-111-t03](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=111) · [002959-016-t01](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=16) |
| 小熊电器 | 归母净利润 | **[002959-007-profit](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=7)** · [002959-007-core](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=7) · [002959-007-equity](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=7) |

## Q10　哪些公司营收同比增长，经营现金流净额却同比下降？

**全景筛选 · 答对**

页面回答　共 7 家符合条件，分别是万和电气、新宝股份、海信家电、苏泊尔、三花智控、九阳股份、格力电器。

原文复核　格力电器、海信家电、苏泊尔、三花智控、九阳股份、万和电气、新宝股份，共 7 家。

分析　首轮漏读“却”后的下降条件，误收经营现金流增长 256.66% 的盾安环境。修正转折词处理后再测。

| 检索范围 | 请求字段 | 依次召回的块（点击查看 PDF） |
|---|---|---|
| 格力电器 | 营业收入 | **[000651-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=7)** · [000651-021-t01](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=21) · [000651-021-t03](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=21) |
| 格力电器 | 经营现金流净额 | **[000651-007-cash](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=7)** · [000651-020-why](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=20) · [000651-079-t02](https://static.cninfo.com.cn/finalpage/2024-08-31/1221092767.PDF#page=79) |
| 海信家电 | 营业收入 | **[000921-008-rev](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=8)** · [000921-023-t03](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=23) · [000921-018-t02](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=18) |
| 海信家电 | 经营现金流净额 | **[000921-008-cash](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=8)** · [000921-023-why](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=23) · [000921-023-t02](https://static.cninfo.com.cn/finalpage/2024-08-30/1221085714.PDF#page=23) |
| 盾安环境 | 营业收入 | **[002011-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-28/1221004317.PDF#page=7)** · [002011-012-t01](https://static.cninfo.com.cn/finalpage/2024-08-28/1221004317.PDF#page=12) · [002011-012-t03](https://static.cninfo.com.cn/finalpage/2024-08-28/1221004317.PDF#page=12) |
| 盾安环境 | 经营现金流净额 | **[002011-007-cash](https://static.cninfo.com.cn/finalpage/2024-08-28/1221004317.PDF#page=7)** · [002011-011-why](https://static.cninfo.com.cn/finalpage/2024-08-28/1221004317.PDF#page=11) · [002011-011-t04](https://static.cninfo.com.cn/finalpage/2024-08-28/1221004317.PDF#page=11) |
| 苏泊尔 | 营业收入 | **[002032-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=7)** · [002032-012-t02](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=12) · [002032-011-t04](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=11) |
| 苏泊尔 | 经营现金流净额 | **[002032-007-cash](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=7)** · [002032-012-why](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=12) · [002032-012-t01](https://static.cninfo.com.cn/finalpage/2024-08-30/1221052523.PDF#page=12) |
| 三花智控 | 营业收入 | **[002050-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-30/1221055932.PDF#page=7)** · [002050-012-t01](https://static.cninfo.com.cn/finalpage/2024-08-30/1221055932.PDF#page=12) · [002050-011-t04](https://static.cninfo.com.cn/finalpage/2024-08-30/1221055932.PDF#page=11) |
| 三花智控 | 经营现金流净额 | **[002050-007-cash](https://static.cninfo.com.cn/finalpage/2024-08-30/1221055932.PDF#page=7)** · [002050-011-why](https://static.cninfo.com.cn/finalpage/2024-08-30/1221055932.PDF#page=11) · [002050-011-t03](https://static.cninfo.com.cn/finalpage/2024-08-30/1221055932.PDF#page=11) |
| 九阳股份 | 营业收入 | **[002242-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=7)** · [002242-012-t01](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=12) · [002242-012-t03](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=12) |
| 九阳股份 | 经营现金流净额 | **[002242-007-cash](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=7)** · [002242-012-why](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=12) · [002242-012-t02](https://static.cninfo.com.cn/finalpage/2024-08-30/1221054105.PDF#page=12) |
| 老板电器 | 营业收入 | **[002508-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=7)** · [002508-013-t01](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=13) · [002508-013-t05](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=13) |
| 老板电器 | 经营现金流净额 | **[002508-007-cash](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=7)** · [002508-012-why](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=12) · [002508-012-t02](https://static.cninfo.com.cn/finalpage/2024-08-27/1220982178.PDF#page=12) |
| 万和电气 | 营业收入 | **[002543-008-rev](https://static.cninfo.com.cn/finalpage/2024-08-24/1220962496.PDF#page=8)** · [002543-018-t01](https://static.cninfo.com.cn/finalpage/2024-08-24/1220962496.PDF#page=18) · [002543-019-t03](https://static.cninfo.com.cn/finalpage/2024-08-24/1220962496.PDF#page=19) |
| 万和电气 | 经营现金流净额 | **[002543-008-cash](https://static.cninfo.com.cn/finalpage/2024-08-24/1220962496.PDF#page=8)** · [002543-018-why](https://static.cninfo.com.cn/finalpage/2024-08-24/1220962496.PDF#page=18) · [002543-018-t02](https://static.cninfo.com.cn/finalpage/2024-08-24/1220962496.PDF#page=18) |
| 浙江美大 | 营业收入 | **[002677-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-30/1221045218.PDF#page=7)** · [002677-020-t03](https://static.cninfo.com.cn/finalpage/2024-08-30/1221045218.PDF#page=20) · [002677-020-t04](https://static.cninfo.com.cn/finalpage/2024-08-30/1221045218.PDF#page=20) |
| 浙江美大 | 经营现金流净额 | **[002677-007-cash](https://static.cninfo.com.cn/finalpage/2024-08-30/1221045218.PDF#page=7)** · [002677-020-why](https://static.cninfo.com.cn/finalpage/2024-08-30/1221045218.PDF#page=20) · [002677-048-t03](https://static.cninfo.com.cn/finalpage/2024-08-30/1221045218.PDF#page=48) |
| 新宝股份 | 营业收入 | **[002705-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-28/1221000253.PDF#page=7)** · [002705-013-t01](https://static.cninfo.com.cn/finalpage/2024-08-28/1221000253.PDF#page=13) · [002705-014-t01](https://static.cninfo.com.cn/finalpage/2024-08-28/1221000253.PDF#page=14) |
| 新宝股份 | 经营现金流净额 | **[002705-007-cash](https://static.cninfo.com.cn/finalpage/2024-08-28/1221000253.PDF#page=7)** · [002705-013-why](https://static.cninfo.com.cn/finalpage/2024-08-28/1221000253.PDF#page=13) · [002705-064-t02](https://static.cninfo.com.cn/finalpage/2024-08-28/1221000253.PDF#page=64) |
| 小熊电器 | 营业收入 | **[002959-007-rev](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=7)** · [002959-015-t03](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=15) · [002959-015-t01](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=15) |
| 小熊电器 | 经营现金流净额 | **[002959-007-cash](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=7)** · [002959-015-why](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=15) · [002959-057-t05](https://static.cninfo.com.cn/finalpage/2024-08-29/1221023249.PDF#page=57) |
