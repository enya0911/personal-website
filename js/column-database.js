/* Standalone widget. Cooperates with existing main.js's documentElement.lang. */
(() => {
 'use strict';
 const el=id=>document.getElementById('shcol-'+id);
 const root=document.getElementById('column-database');
 if(!root || root.dataset.initialized)return;
 root.dataset.initialized='true';
 const articles=Array.isArray(window.SHCOL_ARTICLES)?window.SHCOL_ARTICLES:[];
 const labels={
 zh:{title:'專欄文章資料庫',intro:'搜尋侯勝宗教授歷年已公開發表的文章，依主題、媒體與年份探索，並閱讀媒體原文。',stat:'篇公開作品',query:'關鍵字搜尋',placeholder:'搜尋篇名、主題、媒體、年份…',topic:'主題',media:'媒體',year:'年份',sort:'排序',allTopic:'全部主題',allMedia:'全部媒體',allYear:'全部年份',unknown:'刊期未確認',newest:'最新優先',oldest:'最早優先',reset:'清除篩選',read:'閱讀原文 ↗',member:'原文（可能需登入） ↗',prev:'上一頁',next:'下一頁',empty:'沒有符合條件的文章，請嘗試其他關鍵字或清除篩選。',list:'文章搜尋結果',pagination:'文章分頁',note:'僅收錄已核實公開發表的文章；部分媒體原文可能需登入，未確認刊期者列於最後。篇名保留原文。資料基準：2026-12-12。',results:(n,t,a,b)=>n?'找到 '+n+' 篇（共 '+t+' 篇） · 顯示 '+a+'–'+b+' 篇':'找到 0 篇（共 '+t+' 篇）',page:(p,t)=>'第 '+p+' / '+t+' 頁'},
 en:{title:'Column Article Archive',intro:'Explore Professor Sheng-Tsung Hou’s published articles by topic, publication and year, and read them at their original sources.',stat:'published articles',query:'Keyword search',placeholder:'Search titles, topics, publications, years…',topic:'Topic',media:'Publication',year:'Year',sort:'Sort',allTopic:'All topics',allMedia:'All publications',allYear:'All years',unknown:'Date unconfirmed',newest:'Newest first',oldest:'Oldest first',reset:'Clear filters',read:'Read original ↗',member:'Original (may require sign-in) ↗',prev:'Previous',next:'Next',empty:'No matching articles. Try a different keyword or clear the filters.',list:'Article search results',pagination:'Article pagination',note:'Only confirmed published articles are listed. Some publishers may require sign-in. Unconfirmed dates appear last. Titles remain in their original language. Index cutoff: 2026-12-12.',results:(n,t,a,b)=>n?n+' of '+t+' articles · Showing '+a+'–'+b:'0 of '+t+' articles',page:(p,t)=>'Page '+p+' / '+t},
 ja:{title:'コラム記事データベース',intro:'侯勝宗教授の公開記事をテーマ・媒体・発表年から探し、掲載元の原文をお読みいただけます。',stat:'件の公開記事',query:'キーワード検索',placeholder:'記事名、テーマ、媒体、発表年を検索…',topic:'テーマ',media:'媒体',year:'発表年',sort:'並び順',allTopic:'すべてのテーマ',allMedia:'すべての媒体',allYear:'すべての発表年',unknown:'掲載日未確認',newest:'新しい順',oldest:'古い順',reset:'絞り込みを解除',read:'原文を読む ↗',member:'原文（ログインが必要な場合あり） ↗',prev:'前のページ',next:'次のページ',empty:'該当する記事がありません。キーワードや検索条件を変更してください。',list:'記事検索結果',pagination:'記事ページ移動',note:'公開済みと確認できた記事のみ収録しています。一部の記事はログインが必要です。掲載日未確認の記事は末尾に表示します。記事名は原文のままです。索引基準日：2026-12-12。',results:(n,t,a,b)=>n?t+' 件中 '+n+' 件 · '+a+'–'+b+' 件を表示':t+' 件中 0 件',page:(p,t)=>p+' / '+t+' ページ'}
 };
 const topics={
 '移動創新':['Mobility innovation','モビリティ革新'],'高教創新':['Higher education innovation','高等教育イノベーション'],'高等教育':['Higher education','高等教育'],'高齡照顧':['Aging and care','高齢者ケア'],'社會創新':['Social innovation','社会イノベーション'],'偏鄉創生':['Rural revitalization','地方創生'],'設計未來':['Designing the future','未来デザイン'],'微光抗疫':['Pandemic response','感染症対応'],'平台經濟':['Platform economy','プラットフォーム経済'],'共享經濟':['Sharing economy','シェアリング経済'],'待分類':['Unclassified','未分類']
 };
 const media={
 '聯合報':['United Daily News','聯合報'],'天下獨立評論':['CommonWealth Independent Review','天下独立評論'],'遠見雜誌':['Global Views Magazine','遠見雑誌'],'AnkeCare 創新照顧':['AnkeCare','AnkeCare 創新照顧'],'逢甲人月刊':['Feng Chia Alumni Monthly','逢甲人月刊'],'未來城市':['Future City','未来都市'],'社企流':['Social Enterprise Insights','社企流'],'愛長照':['iLong-Term Care','愛長照'],'Medium':['Medium','Medium']
 };
 const columns={'入世學術':['Engaged Scholarship','入世学術'],'華人精英':['Chinese Elite','華人エリート'],'名人堂':['Opinion Column','名人堂'],'名家縱論':['Expert Perspective','専門家の視点'],'民意論壇':['Readers’ Forum','読者論壇'],'科技．人文聯合講座':['Technology and Humanities','科学技術と人文'],'侯勝宗專欄':['Prof. Hou’s Column','侯勝宗コラム'],'你我都是社企家':['We Are All Social Entrepreneurs','私たちは皆社会起業家']};
 const trans=(v,map,l)=>l==='zh'?v:(map[v]?.[l==='en'?0:1]||v);
 const norm=s=>String(s??'').normalize('NFKC').toLowerCase();
 const getLang=()=>document.documentElement.lang.toLowerCase().startsWith('ja')?'ja':document.documentElement.lang.toLowerCase().startsWith('en')?'en':'zh';
 let lang=getLang(),page=1,lastLang='',pageSize=12;
 const unique=key=>[...new Set(articles.map(a=>a[key]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'zh-Hant'));
 const topicValues=unique('topic'),mediaValues=unique('media'),yearValues=[...new Set(articles.filter(a=>a.date).map(a=>a.date.slice(0,4)))].sort().reverse();
 const controls={topic:el('topic'),media:el('media'),year:el('year'),sort:el('sort')};
 const opt=(v,t)=>{const o=document.createElement('option');o.value=v;o.textContent=t;return o};
 function options(select,items){const before=select.value;select.replaceChildren(...items.map(([v,t])=>opt(v,t)));if([...select.options].some(o=>o.value===before))select.value=before}
 const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
 function updateLabels(){
  lang=getLang();const t=labels[lang]; 
  for(const [id,text] of Object.entries({title:t.title,intro:t.intro,'stat-label':t.stat,'query-label':t.query,'topic-label':t.topic,'media-label':t.media,'year-label':t.year,'sort-label':t.sort,reset:t.reset,prev:t.prev,next:t.next,empty:t.empty,note:t.note}))el(id).textContent=text;
  el('query').placeholder=t.placeholder;el('list').setAttribute('aria-label',t.list);el('pagination').setAttribute('aria-label',t.pagination);
  options(controls.topic,[['',t.allTopic],...topicValues.map(v=>[v,trans(v,topics,lang)])]);
  options(controls.media,[['',t.allMedia],...mediaValues.map(v=>[v,trans(v,media,lang)])]);
  options(controls.year,[['',t.allYear],...yearValues.map(v=>[v,v]),...(articles.some(a=>!a.date)?[['unknown',t.unknown]]:[])]);
  options(controls.sort,[['new',t.newest],['old',t.oldest]]);
 }
 function card(a,t){
  const art=node('article','shcol-article');
  const meta=node('div','shcol-meta');
  const outlet=trans(a.media,media,lang);
  meta.append(node('span','shcol-media',outlet+(a.column?' · '+trans(a.column,columns,lang):'')));
  const date=node(a.date?'time':'span','shcol-date',a.date||t.unknown);
  if(a.date)date.dateTime=a.date;meta.append(date);
  const h=node('h4','',a.title);h.lang='zh-TW';art.append(meta,h);
  if(a.authors!=='侯勝宗'){const by=node('p','shcol-byline',a.authors);by.lang='zh-TW';art.append(by)}
  const bottom=node('div','shcol-bottom');
  bottom.append(node('span','shcol-tag',trans(a.topic,topics,lang)));
  const link=node('a','shcol-link',a.access==='member'?t.member:t.read);
  try{const u=new URL(a.url);if(u.protocol==='https:'){link.href=u.href;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label',link.textContent+' — '+a.title);bottom.append(link)}}catch{}
  art.append(bottom);return art;
 }
 function render(){
  const t=labels[lang],terms=norm(el('query').value).trim().split(/\s+/).filter(Boolean),topic=controls.topic.value,med=controls.media.value,year=controls.year.value,order=controls.sort.value;
  const matched=articles.filter(a=>{
   if(topic&&a.topic!==topic||med&&a.media!==med||year&&(year==='unknown'?!!a.date:!a.date?.startsWith(year)))return false;
   const hay=norm([a.title,a.authors,a.media,a.column,a.topic,a.date,...(topics[a.topic]||[]),...(media[a.media]||[]),...(columns[a.column]||[])].join(' '));
   return terms.every(term=>hay.includes(term));
  }).sort((a,b)=>{
   if(!a.date&&!b.date)return a.title.localeCompare(b.title,'zh-Hant');
   if(!a.date)return 1;if(!b.date)return -1;
   return (order==='old'?a.date.localeCompare(b.date):b.date.localeCompare(a.date))||a.title.localeCompare(b.title,'zh-Hant');
  });
  const pages=Math.max(1,Math.ceil(matched.length/pageSize));page=Math.max(1,Math.min(page,pages));
  const start=(page-1)*pageSize,end=Math.min(page*pageSize,matched.length);
  el('total').textContent=articles.length;
  el('results').textContent=t.results(matched.length,articles.length,start+1,end);
  el('list').replaceChildren(...matched.slice(start,end).map(a=>card(a,t)));
  el('empty').hidden=matched.length>0;
  el('pagination').hidden=pages<=1;el('prev').disabled=page===1;el('next').disabled=page===pages;el('page').textContent=t.page(page,pages);
 }
 for(const field of Object.values(controls))field.addEventListener('change',()=>{page=1;render()});
 el('query').addEventListener('input',()=>{page=1;render()});
 el('reset').addEventListener('click',()=>{el('query').value='';for(const k of ['topic','media','year'])controls[k].value='';controls.sort.value='new';page=1;render();el('query').focus()});
 el('prev').addEventListener('click',()=>{page--;render();root.scrollIntoView({block:'start',behavior:'smooth'})});
 el('next').addEventListener('click',()=>{page++;render();root.scrollIntoView({block:'start',behavior:'smooth'})});
 updateLabels();render();lastLang=lang;
 new MutationObserver(()=>{if(getLang()!==lastLang){updateLabels();lastLang=lang;render()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
