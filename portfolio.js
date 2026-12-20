'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const inBrowser=typeof window.getComputedStyle==='function';
const inProjects=inBrowser&&document.documentElement.dataset.page==='projects';
let lang=inBrowser&&new URLSearchParams(location.search).get('lang')==='en'?'en':'ko',selected=0,resizeSlides,originButton;
const L=(kr,en)=>lang==='ko'?kr:en;
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const img=(key,alt)=>'<img src="media-'+key+'.webp" alt="'+alt+'" draggable="false">';
const link=(url,label)=>'<a class="external" target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+'</a>';
const pair=(...imgs)=>'<div class="duo">'+imgs.join('')+'</div>';
const trio=(imgs,cls='')=>'<div class="triptych '+cls+'">'+imgs.join('')+'</div>';
const detail=(title,copy)=>'<div class="detail"><h3>'+title+'</h3><p>'+copy+'</p></div>';
const metrics=(data)=>'<div class="metrics">'+data.map(([n,desc])=>'<div class="metric"><b>'+n+'</b><span>'+desc+'</span></div>').join('')+'</div>';
// AHEAD Instagram Insights. Account totals cover Sep 19–Dec 17 inclusive.
// Per-Reel figures below are rounded lifetime views of selected posts.
const aheadAccount={views:'1,114,397',nonFollowers:'99.4%',interactions:'39,955',visits:'4,200',taps:'162'};
function instagramOverview(){
 const a=aheadAccount;
 const facts=[
  [a.views,L('전체 조회수','Total views')],
  [a.interactions,L('콘텐츠 상호작용','Content interactions')],
  [L('약 ','≈')+a.visits,L('프로필 방문','Profile visits')],
  [a.taps,L('프로필 링크 클릭','Bio link taps')]
 ];
 return '<section class="insights" aria-labelledby="ig-outcomes">'+
  '<div class="stats-heading"><h3 id="ig-outcomes">'+L('인스타그램 계정 성과','Instagram performance')+'</h3><span>'+L('2026년 9월 19일 – 12월 17일 · 90일','19 September – 17 December 2026 · 90 days')+'</span></div>'+
  '<dl class="quick-facts">'+facts.map(([value,label])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'+
  '<div class="organic-breakdown"><p>'+L('전체 조회수의 <strong>'+a.nonFollowers+'</strong>가 비팔로워에게서 나왔습니다.','Non-followers accounted for <strong>'+a.nonFollowers+'</strong> of all views.')+'</p>'+
  '<div class="split-track" aria-hidden="true"><i style="width:'+a.nonFollowers+'"></i></div>'+
  '<div class="split-values"><span>'+L('비팔로워 ','Non-followers ')+a.nonFollowers+'</span><span>'+L('팔로워 0.6%','Followers 0.6%')+'</span></div></div>'+
  '<small>'+L('출처 · @ahead_kr 인스타그램 인사이트. 프로필 링크 클릭과 예약 확정은 별개입니다.','Source · @ahead_kr Instagram Insights. Bio link taps do not indicate confirmed bookings.')+'</small></section>';
}
const topReels=[
 {ko:'헤드스파 데이트',en:'Head spa date',date:'11.17',views:630000,shares:792,creator:'pada_heli',url:'https://www.instagram.com/reel/Df1vdAyzANU/'},
 {ko:'두피 확대 체험',en:'Scalp close-up',date:'12.02',views:253000,shares:249,creator:'larissa__godoy_',url:'https://www.instagram.com/reel/DgblLSix732/'},
 {ko:'핑크 헤드스파',en:'Pink head spa',date:'11.13',views:75000,shares:45},
 {ko:'서울 헤드스파 방문',en:'Seoul head spa visit',date:'09.26',views:62000,shares:39},
 {ko:'첫 헤드스파 경험',en:'First head spa visit',date:'09.10',views:47000,shares:42},
 {ko:'서울 뷰티 여행',en:'Seoul beauty trip',date:'12.15',views:24000,shares:92,creator:'eveeve.m',url:'https://www.instagram.com/reel/Dg9OPZWTxil/'}
];
const reelViews=n=>L((n/10000)+'만',n.toLocaleString('en-US'));
function creatorResults(){
 const displayDate=date=>L(date,Number(date.slice(3))+' '+['Sep','Oct','Nov','Dec'][Number(date.slice(0,2))-9]);
 return '<section class="analysis-row creators"><div><h3>'+L('크리에이터 협업','Creator partnerships')+'</h3><p>'+
 L('크리에이터 섭외부터 촬영 가이드 작성, 방문 일정 조율과 게시물 검토까지 맡았습니다. 9월부터 12월까지 게시한 릴스 중 여섯 편의 누적 조회수는 약 109만 회였습니다.','I recruited creators, wrote filming briefs, coordinated visits and reviewed posts. Six Reels published between September and December drew about 1.09 million views in total.')+
 '</p></div><div class="comparison"><table><caption>'+L('릴스 6편의 누적 조회수와 공유 수','Lifetime views and shares for six Reels')+'</caption><thead><tr>'+
 [L('릴스','Reel'),L('게시일','Posted'),L('조회수','Views'),L('공유','Shares')].map(label=>'<th scope="col">'+label+'</th>').join('')+
 '</tr></thead><tbody>'+topReels.map(r=>{const title=L(r.ko,r.en);return '<tr><th scope="row">'+(r.url?link(r.url,title):title)+'</th><td>'+displayDate(r.date)+'</td><td>'+reelViews(r.views)+'</td><td>'+r.shares+'</td></tr>'}).join('')+
 '</tbody></table><small>'+L('2026년 9월 3일 이후 게시한 릴스별 누적 실적입니다. 조회수는 인스타그램 표시 기준으로 반올림했으며, 계정의 90일 조회수와 합산하지 않습니다.','Lifetime results for selected Reels posted since 3 September 2026. Views are rounded as shown on Instagram and counted separately from the 90-day account total.')+'</small>'+
 '<small>'+L('다른 협업 릴스','More creator Reels')+' · '+link('https://www.instagram.com/reel/Df4hhdhSj2k/','@thesenaslife')+' · '+link('https://www.instagram.com/reel/Dg_SOp5x36p/','@jhyoursunshine')+'</small></div></section>';
}
function responsibilities(rows){
 return '<dl class="responsibilities">'+rows.map(([title,copy])=>'<div><dt>'+title+'</dt><dd>'+copy+'</dd></div>').join('')+'</dl>'
}
const sectionTitle=(a,b)=>'<h3 class="section-title">'+L(a,b)+'</h3>';
function creatorTikToks(){
 return [
  ['tt-desiree','https://vt.tiktok.com/ZSGxW42gG/','@im.desireee',L('스페인어','Spanish')],
  ['tt-celia','https://vt.tiktok.com/ZSGxWyGdp/','@celiarooo',L('영어','English')]
 ];
}
function selectedSocial(){
 const work=[
  ['reel/Dd81mLgpL_i/',L('한국 약국에서 찾은 두피 케어 제품','Scalp care finds at Korean pharmacies')],
  ['reel/DeUK6FFJ-2A/',L('핑크를 좋아하는 사람이 헤드스파를 열면','When a pink lover opens a head spa')],
  ['p/DfjlogzGvQr/',L('11월 서울 여행 버킷리스트','A November bucket list for Seoul')],
  ['reel/DfWsX-OpRQu/',L('다이소 두피 케어 아이템 5가지','Five scalp care finds at Daiso')],
  ['reel/Df6qMbfp3bv/',L('신사동 헤드스파에서 보낸 60분','An hour at a head spa in Sinsa')]
 ];
 const features=creatorTikToks();
 return '<section id="social-selection" tabindex="-1"><div><h3>'+L('인스타그램 자체 기획','Original Instagram content')+'</h3><p>'+L('여행 전 저장해 둘 쇼핑 정보부터 어헤드의 핑크색 공간과 실제 관리 과정까지, 해외 방문객을 위한 릴스 네 편과 게시물 한 편을 직접 기획했습니다.','I planned four Reels and a post for visitors to Seoul, covering local shopping finds, AHEAD’s pink interiors and the head spa experience.')+'</p><ol>'+
 work.map(([path,title],i)=>'<li><a target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/'+path+'"><small>0'+(i+1)+'</small><span>'+title+'</span><em>'+(i===2?L('게시물','Post'):L('릴스','Reel'))+'</em></a></li>').join('')+
 '</ol></div><div><h3>'+L('틱톡 크리에이터 협업','TikTok collaborations')+'</h3><div class="tt-pair">'+
 features.map(([photo,url,handle,langName])=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'"><div>'+img(photo,'')+'<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="21" fill="#171714b5"/><path fill="white" d="M18 14L31 22L18 30Z"/></svg></div><b>'+handle+'</b><small>'+langName+'</small></a>').join('')+'</div></div></section>';
}

function aheadScope(){
 return sectionTitle('해외 고객을 위한 채널 운영','Marketing to international visitors')+responsibilities([
  [L('콘텐츠 전략과 채널 운영','Editorial planning'),L('서울의 헤드스파 브랜드와 해외 고객의 후기를 비교해 콘텐츠 주제를 정했습니다. 인스타그램과 틱톡을 운영하며 매주 릴스 두 편과 카드뉴스 한 편을 기준으로 발행 일정을 짰습니다.','I reviewed other Seoul head spas and international guest feedback to plan content for Instagram and TikTok. My weekly calendar paired two Reels with one carousel.')],
  [L('기획부터 촬영·편집까지','Production'),L('주 1회 현장에서 두피 진단과 관리 과정을 촬영했습니다. 고객 시점 영상, ASMR, 짧은 유머 영상에 맞춰 콘티와 영문 자막을 쓰고 편집했습니다. 할로윈 팔로워 이벤트와 계절별 두피 관리 콘텐츠도 기획했습니다.','I filmed sessions on site each week, from scalp analysis to the final rinse. I storyboarded, edited and subtitled first-person visits, ASMR and comedy clips in English. I also planned a Halloween giveaway and seasonal scalp-care posts.')],
  [L('크리에이터 섭외와 협업','Creator partnerships'),L('한국에 거주하거나 방한을 계획한 해외 크리에이터를 발굴해 연락처와 협업 이력을 관리했습니다. 유·무가 협업 제안, 한영 계약서와 촬영 가이드 작성, 공동 게시와 콘텐츠 사용 범위 협의를 맡았습니다.','I built a roster of international creators based in or visiting Korea. I managed paid and gifted outreach, prepared bilingual agreements and filming guides, and negotiated collaborative posts and content usage rights.')],
  [L('방문 예약과 게시 관리','Visit coordination'),L('영문 문의에 응대하고 동반 인원과 관리 코스를 확인해 방문 일정을 조율했습니다. 예약 안내와 방문 전 리마인더를 보내고 촬영 후에는 게시물 검수와 업로드 일정까지 관리했습니다.','I handled enquiries in English, confirmed treatments and group sizes, scheduled visits, sent reminders and tracked post approvals and publication dates.')],
  [L('웹사이트와 검색 전략','Search and booking design'),L('해외 고객이 검색에서 코스 비교와 예약까지 이어갈 수 있도록 웹사이트를 기획했습니다. 일반 검색과 AI 검색을 고려해 프로그램별 설명과 자주 묻는 질문을 구성하고, 예약 신청부터 매장 관리자의 확인까지 화면 흐름을 설계했습니다.','I planned a website for travellers researching treatments in Seoul. I structured programme descriptions and FAQs for search engines and AI search, then mapped each step from a guest’s booking request to staff confirmation.')],
  [L('리뷰 운영과 성과 분석','Reviews and reporting'),L('구글 지도 리뷰를 인스타그램 스토리와 하이라이트로 재구성했습니다. 매달 인스타그램의 일반 콘텐츠와 광고 성과를 나눠 보고, 릴스별 조회와 반응을 비교해 다음 달의 촬영 주제와 협업 방향을 정했습니다.','I adapted Google Maps reviews into Instagram Stories and Highlights. Each month I separated organic and paid performance and compared Reel views and reactions to plan the next month’s shoots and partnerships.')]
 ]);
}
function partnerPage(){
 return '<section class="partner-example">'+
 detail(L('대행사 사전 입점 페이지','Agency pre-registration'),L('대행사가 신청 전에 확인할 세 가지를 첫 화면에 모았습니다. 어떤 요청을 받는지, 수수료가 얼마인지, 초기 혜택은 몇 곳까지인지 설명하고 바로 아래에 신청서를 배치했습니다.','I put three questions first. What briefs will agencies receive? What does it cost? How many partners qualify for the offer? The form follows the answers.'))+
 '<a class="partner-art" target="_blank" rel="noopener noreferrer" href="https://gwanggokok.com/partner/apply" aria-label="'+L('광고콕 공식 대행사 사전 입점 신청서 보기','Open the official pre-registration form')+'">'+
 '<span lang="ko"><small>광고 대행사 초기 파트너 모집</small><strong>광고는 잘하는데,<br>영업이 늘 숙제였다면</strong></span>'+
 '<span lang="ko"><span><b>0원</b> 첫 3건 매칭 수수료</span><span><b>0원</b> 가입비 · 월회비 · 제안비</span><span><b>40곳</b> 심사 통과 기준 선착순 모집</span><em>결제처리비 3.3% 별도</em></span></a>'+
 '<div class="partner-actions"><a class="solid" href="https://gwanggokok.com/partner/apply" target="_blank" rel="noopener noreferrer">'+L('사전 입점 신청서 보기','View the application')+'</a>'+
 '<a class="action" href="https://gwanggokok.com/" target="_blank" rel="noopener noreferrer">'+L('광고콕 홈페이지 보기','Visit the official site')+'</a></div></section>';
}
function adkokStory(){
 return '<div class="gk-identity">'+img('ad-logo',L('광고콕 로고와 슬로건, 사장님과 광고대행사를 잇다','Gwanggokok logo and tagline'))+'</div>'+
 detail(L('브랜드 내러티브 수립','Brand narrative'),L('“광고 선택의 주도권을 사장님에게.” 광고를 잘 몰라도 자기 가게에 맞는 제안을 고를 수 있어야 한다는 생각에서 출발했습니다. 사장님이 요청서 한 장으로 여러 대행사의 견적과 업무 범위를 비교하고, 본전계산기로 광고비를 회수하려면 얼마나 더 팔아야 할지 가늠하는 과정을 브랜드 이야기의 중심에 뒀습니다.','“Put business owners in charge of choosing their ads.” I built the brand story around a decision a shop owner can make without advertising expertise. With one brief, they can compare agency fees and scope, then use a break-even calculator to estimate the extra sales needed to cover the cost.'))+

 '<details class="guide"><summary>'+L('브랜드 가이드','Brand guidelines')+'<span>'+L('로고 · 컬러 · 서체 · 아이콘','Logo · Colour · Type · Icons')+'</span></summary><div tabindex="0">'+img('ad-bi',L('광고콕 브랜드 아이덴티티 가이드 원본','Original Gwanggokok identity guidelines'))+'</div></details>'+
 detail(L('슬로건과 고객별 메시지','Tagline and audience copy'),L('‘사장님과 광고대행사를 잇다’를 공통 슬로건으로 정했습니다. 광고 문안에서는 각자 서비스를 찾는 이유를 첫 줄에 담았습니다.','I chose “Connecting business owners and agencies” as the tagline. Each ad opens with the reason that audience would use the service.'))+
 '<div class="audiences"><div><span>'+L('사장님에게','For business owners')+'</span><strong>'+L('우리 가게에 맞는 광고, 콕.','Find the right advertising for your shop.')+'</strong></div><div><span>'+L('대행사에게','For agencies')+'</span><strong>'+L('콜드콜 47통째, “광고 안 해요”만 듣고 있다면?','47 cold calls in and still hearing “No, thanks”?')+'</strong></div></div>'+
 partnerPage()+
 '<figure class="blog-head">'+img('gk-blog',L('광고콕 네이버 공식 블로그 헤더 시안','Gwanggokok Naver blog header design'))+'<figcaption>'+L('네이버 공식 블로그 헤더 시안','Header concept for the official Naver blog')+'</figcaption></figure>'+
 sectionTitle('론칭 마케팅 전략','Launch marketing strategy')+
 responsibilities([
 [L('서비스 활성화 지표','Measuring activity'),L('가입한 대행사 중 실제 요청서에 제안한 곳이 얼마나 되는지, 사장님이 받은 제안은 몇 건인지 확인하는 것을 론칭 후의 핵심 과제로 정했습니다.','For launch, I prioritised two measures of activity. How many registered agencies respond to a brief? How many proposals does each owner receive?')],
 [L('대행사 사전 모집','Partner acquisition'),L('입점 혜택과 신청 절차를 정리해 파트너 안내서, 입점 상담 신청서와 모집 페이지를 기획했습니다. 광고업계 커뮤니티와 소상공인 커뮤니티를 구분해 매체별 광고 상품과 비용도 비교했습니다.','I prepared the partner guide, enquiry form and recruitment page, explaining eligibility, benefits and next steps. I compared placements and rates across agency and small-business communities.')],
 [L('서비스 사용 경험','Product communication'),L('개발팀과 함께 첫 화면 구성과 이용 정책을 검토했습니다. 광고비를 회수하려면 얼마를 팔아야 하는지 보여주는 본전계산기 개선안을 제안하고 요청서 등록, 제안 도착, 매칭과 취소 단계의 카카오 알림톡을 작성했습니다.','I reviewed the homepage and service policies with the development team, proposed improvements to the break-even calculator, and wrote Kakao notifications for briefs, proposals, matches and cancellations.')],
 [L('콘텐츠와 검색','Creative and search'),L('로고 사용 규칙과 컬러, 서체를 정리한 브랜드 가이드를 바탕으로 티저 페이지, 네이버 블로그, 인스타그램과 메타 광고 소재를 기획했습니다. 두 고객군별로 티저와 론칭 영상의 콘티, 카피, 내레이션과 편집을 맡고 검색 결과와 링크 공유에 쓸 제목, 설명, 대표 이미지를 개발팀에 전달했습니다.','I planned the teaser page, Naver blog, Instagram posts and Meta ads. I developed storyboards, copy, voiceovers and edits for audience-specific teaser and launch videos, and prepared search metadata and social preview assets for engineering.')],
 [L('매체 계획과 운영','Media and operations'),L('2027년 1월 중순 론칭에 맞춰 사전 모집부터 3월까지의 주간 콘텐츠 일정을 짰습니다. 메타, 유튜브, 네이버, 구글의 매체별 예산안을 세우고 커뮤니티 홍보, 보도자료와 OTT 광고 집행을 검토했습니다. 신청 현황을 확인할 관리자 알림도 기획했습니다.','I built a weekly calendar from partner recruitment through March for a mid-January 2027 launch. I planned budgets for Meta, YouTube, Naver and Google, evaluated community placements, PR and streaming ads, and specified application alerts for the operations team.')]
 ]);
}
function strip(id,items,title){
 return '<section class="asset-group '+id+'" aria-label="'+title+'"><div class="asset-strip" tabindex="0">'+items.map(([key,alt])=>'<figure>'+img(key,alt)+'</figure>').join('')+'</div><div class="slide-nav"><span aria-live="polite"></span><button class="circle back" aria-label="'+L('이전 이미지','Previous image')+'">'+icon('chev')+'</button><button class="circle" aria-label="'+L('다음 이미지','Next image')+'">'+icon('chev')+'</button></div></section>';
}
function initStrips(){
 for(const parent of $$('.asset-group')){
  const rail=parent.querySelector('.asset-strip'),buttons=parent.querySelectorAll('button'),num=parent.querySelector('span');
  const step=()=>rail.children[1].offsetLeft-rail.children[0].offsetLeft;
  function update(){
   const w=step();if(!w)return;
   const first=Math.round(rail.scrollLeft/w)+1,last=Math.min(rail.children.length,first+Math.round(rail.clientWidth/w)-1);
   num.textContent=(first===last?first:first+' – '+last)+' / '+rail.children.length;
   buttons[0].disabled=rail.scrollLeft<2;buttons[1].disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2;
  }
  buttons.forEach((b,i)=>b.onclick=()=>rail.scrollBy({left:(i?1:-1)*step()*Math.round(rail.clientWidth/step())}));
  rail.addEventListener('scroll',update,{passive:true});rail.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();rail.scrollBy({left:e.key==='ArrowLeft'?-step():step()})}};
  stripWatcher.observe(rail);update();
 }
}
const stripWatcher=new ResizeObserver(entries=>entries.forEach(entry=>entry.target.dispatchEvent(new Event('scroll'))));

function retargetingCase(){
 const examples=[
  {
   state:L('품절 상품이 다시 들어왔을 때','When a sold-out item returns'),
   intent:L('나이키 재킷을 위시리스트에 담아 둔 고객에게 다시 주문할 수 있다는 소식을 먼저 전했습니다.','For a shopper who had saved the Nike jacket, the first thing to know was that it was available to order again.'),
   title:'Back in stock',
   body:'Your favorite has returned: a sold-out item from your wishlist is back in stock. Seize the moment and shop it now before it’s gone.',
   photo:'nike',brand:'Nike',product:'Storm-FIT Swift jacket',size:'DE 38',price:'€140.00'
  },
  {
   state:L('재고가 한 점만 남았을 때','When only one piece is left'),
   intent:L('JW 앤더슨 재킷을 저장한 고객에게는 남은 수량을 첫 문장에 밝혀, 구매를 미뤄도 될지 판단할 수 있게 했습니다.','For a shopper who had saved the JW Anderson jacket, the opening line made the remaining quantity clear so they could decide whether to wait.'),
   title:'Last chance',
   body:'Act fast: there’s only one piece left of an item you’ve saved to your wishlist. Buy it now before it’s sold out.',
   photo:'jwa',brand:'JW Anderson',product:'Cotton bomber jacket',size:'EU 44',price:'<s>€890.00</s> <strong>€534.00</strong>'
  }
 ];
 return '<section id="retargeting" aria-labelledby="retarget-title" tabindex="-1">'+
  '<div class="rt-heading"><div><p class="rt-credit" lang="en">Mytheresa × Wunderkind</p>'+
  '<h3 id="retarget-title">'+L('고객이 눈여겨본 상품,<br>언제 다시 알려야 할까?','When should we remind shoppers <br>about a piece they liked?')+'</h3></div>'+
  '<div class="rt-result"><strong>+20%</strong><p>'+L('리타기팅 캠페인 전체 구매 전환율<br>전년 대비','Retargeting purchase conversion<br>Year over year')+'</p></div></div>'+
  '<dl class="rt-process">'+
   '<div><dt>'+L('프로젝트 총괄','Project lead')+'</dt><dd>'+L('미국 Wunderkind와 진행한 이탈 고객 리타기팅 프로젝트의 PM을 맡았습니다. 고객의 행동에 따라 어떤 상품을 언제 다시 보여줄지 정하고, 발송 후 구매 전환율을 추적했습니다.','I led Mytheresa’s retargeting project with US partner Wunderkind. I decided which product to show each shopper and when to send a reminder, then tracked purchase conversion.')+'</dd></div>'+
   '<div><dt>'+L('고객과 상품 연결','Matching the product')+'</dt><dd>'+L('상품 조회, 위시리스트 저장, 장바구니 이탈을 기준으로 발송 대상을 나눴습니다. 자동 발송 시스템에 Mytheresa Product Feed를 연결해 고객이 보던 상품의 이름과 사진, 상세 페이지 링크를 메일에 자동으로 불러왔습니다.','I distinguished between product views, wishlist saves and abandoned carts. I connected the Mytheresa Product Feed to the automated email journeys so each message featured the relevant product name, image and a direct link to its detail page.')+'</dd></div>'+
   '<div><dt>'+L('발송 시점','Timing the email')+'</dt><dd>'+L('위시리스트에 담은 상품이 품절이라면 지금 메일을 받아도 살 수 없습니다. 이때는 재입고를 기다렸습니다. 반대로 재고가 한 점 남으면 품절되기 전에 그 사실을 알렸습니다.','If a saved item was sold out, a reminder wouldn’t help the shopper buy it. We waited for it to come back. When stock dropped to one, the useful moment was before it sold out.')+'</dd></div>'+
  '</dl>'+
  '<div class="rt-examples"><h4>'+L('위시리스트 이메일 두 편','Two wishlist emails')+'</h4><p>'+L('실제 발송한 메일에서 일부를 발췌했습니다. 두 메일 모두 ‘SHOP NOW’를 누르면 저장해 둔 재킷의 상세 페이지가 바로 열리도록 했습니다.','In both of the emails excerpted below, “SHOP NOW” took the shopper straight to the jacket they had saved.')+'</p></div>'+
  '<div class="mail-pair">'+examples.map((item,i)=>
   '<article class="rt-sample"><div class="rt-caption"><h5><span>0'+(i+1)+'</span>'+item.state+'</h5><p>'+item.intent+'</p></div>'+
   '<figure class="message-sample" lang="en"><h6>'+item.title+'</h6><p>'+item.body+'</p>'+
    img(item.photo,item.brand+' '+item.product)+
    '<figcaption><b>'+item.brand+'</b><span>'+item.product+'</span><span>Size '+item.size+'</span><span>'+item.price+'</span></figcaption>'+
   '</figure></article>').join('')+'</div></section>';
}

const retargetHash='#mytheresa-retargeting';
function showRetargeting(){
 const block=$('#retargeting');
 if(!block)return;
 block.focus({preventScroll:true});
 const align=()=>{modal.scrollTop+=block.getBoundingClientRect().top-$('.dialog-nav').getBoundingClientRect().bottom-14};
 align();
 // Type and campaign photos above this section can change its offset on first visit.
 const start=modal.scrollTop;
 Promise.all([document.fonts.ready,...$$('#story .campaign-photos img').map(photo=>photo.decode().catch(()=>{}))]).then(()=>{
  if(block.isConnected&&document.activeElement===block&&Math.abs(modal.scrollTop-start)<3)align();
 });
}
function clearRetargetHash(){
 if(inBrowser&&[retargetHash,'#ahead'].includes(location.hash))history.replaceState(history.state,'','#index');
}


function mytheresaStory(){
 return strip('we-chat',[
 ['account',L('마이테레사 위챗 공식 계정과 동영상','WeChat official account and video feed')],
 ['messages',L('위챗을 통해 전달한 브랜드 소식','Brand stories delivered through WeChat')],
 ['brands',L('디자이너별 탐색 메뉴','Designer directory')],
 ['edit',L('이번 주 신상품 화면','Weekly arrivals')],
 ['wechat',L('추천 상품 목록','Selected pieces')],
 ['fashion',L('상품 탐색과 더 보기','Product discovery and load more')]
 ],'Mytheresa · WeChat')+
 detail('WeChat Mini Program',L('공식 계정에서 받은 소식과 상품 탐색 화면입니다. 중국 CRM 운영을 위해 SAP에서 현지 이메일 발송 시스템으로 이전하는 프로젝트도 이끌었습니다.','These are the messages from the official account and the shopping screens that followed. I also led the migration from SAP to a local email provider in China.'))+
 metrics([['+30%',L('전년 대비 구매 전환율','Conversion rate, year over year')],['+18%',L('중국 시장 매출 증가율','Regional revenue growth')],['98%',L('중국 CRM 이메일 도달률','China CRM email deliverability')]])+
 detail('Calvin Klein Collection × Mytheresa',L('2025 가을 컬렉션을 독점 선공개한 뉴스레터입니다. 거리에서 촬영한 세 컷을 통해 서로 다른 실루엣과 레이어링을 보여줍니다.','The exclusive Fall 2025 preview featured three street photographs highlighting layering and silhouette.'))+
 '<div class="collection" lang="en"><div><span>MYTHERESA</span><h4>Calvin Klein Collection<br>× Mytheresa</h4><p>Where style becomes the story – instinctive layers and sharp silhouettes define the Exclusive Fall 25 Pre-Launch.</p></div><div class="campaign-photos">'+['ck1','ck2','ck3'].map((file,i)=>img(file,'Calvin Klein Collection · Fall 2025 / '+(i+1))).join('')+'</div></div>'+
 metrics([['44%',L('이메일 오픈율','Email open rate')],['2.5%',L('캠페인 전환율','Campaign conversion rate')]])+
 retargetingCase()
}
const projects=[
 {
 id:'ahead',asset:'ahead',name:()=> 'AHEAD SEOUL',
 type:()=>L('글로벌 마케팅 · 콘텐츠 · 크리에이터 협업','Global Marketing & Creator Partnerships'),
 headline:()=>L('서울의 헤드스파를 처음 만나는 여행자에게','A first look at a Seoul head spa'),
 content:()=>selectedSocial()+creatorResults()+aheadScope()+detail('Fall hair notes',L('서울의 건조한 가을을 소재로 영문 카드뉴스 여덟 장을 만들었습니다. 두피가 당기는 이유부터 드라이어 사용법까지 한 장에 한 가지씩 담고, 마지막 장에서 어헤드의 관리 과정을 소개했습니다.','I built an eight-slide Instagram carousel around Seoul’s dry autumn air. Each slide covers one question, from a tight scalp to blow-drying, before introducing the AHEAD experience.'))+
 '<div class="deck-window" lang="en" tabindex="0" aria-label="Fall hair notes"></div><div class="slide-nav"><span aria-live="polite"></span><button class="circle back" aria-label="'+L('이전 카드','Previous slide')+'">'+icon('chev')+'</button><button class="circle" aria-label="'+L('다음 카드','Next slide')+'">'+icon('chev')+'</button></div>'+
 detail('Head Spa ASMR',L('눈을 가리는 순간, 흐르는 물, 거품이 이는 손끝을 가까이서 담았습니다. 시술 순서를 따라 물소리와 손의 움직임이 이어지도록 편집한 66초 릴스의 주요 장면입니다.','An eye mask settles into place. Water runs, then hands work up a lather. These stills come from a 66-second Reel I edited around the sounds and gestures of a session.'))+
 trio([img('ritual',L('헤드스파 시작 전 아이 마스크','Eye mask at the start of a session')),img('light',L('붉은 조명 아래 흐르는 물','Running water under red light')),img('lather',L('거품을 내는 손길','Working shampoo into a lather'))])+
 pair(img('ahead',L('어헤드 서울 핑크 타월 캠페인','AHEAD Seoul pink towel artwork')),img('space',L('어헤드 서울 리셉션','AHEAD Seoul reception')))
 },
 {
 id:'adkok',asset:'gk-mark',name:()=>L('광고콕','Gwanggokok'),
 type:()=>L('브랜딩 · 브랜드 내러티브 · 마케팅 전략','Branding · Brand Narrative · Marketing Strategy'),
 headline:()=>L('사장님과 광고대행사를 잇다','Connecting business owners and agencies'),
 content:adkokStory
 },
 {
 id:'myth',asset:'ck3',name:()=> 'Mytheresa',
 type:()=>L('글로벌 CRM · 중국 현지화','Global CRM & Localization'),
 headline:()=>L('위챗 스토어와 재입고 알림을 설계한 방법','Shopping on WeChat and returning through email'),
 content:mytheresaStory
 },
 {
 id:'milli',asset:'shop',name:()=> 'MILLIMILLI',
 type:()=>L('미국 아마존 · 이커머스','Amazon US & E-commerce'),
 headline:()=>L('미국 고객의 검색어로 쓴 상품 설명','Merchandising for US beauty shoppers'),
 content:()=>img('shop',L('밀리밀리 미국 아마존 스토어의 미스트와 앰플 구성','MILLIMILLI’s Amazon US storefront with mist and ampoule bundles'))

 },
 {
 id:'ader',asset:'ifc',name:()=> 'ADERERROR',
 type:()=>L('글로벌 브랜드 마케팅 · PR','Global Brand Marketing & PR'),
 headline:()=>L('상하이 IFC 몰 플러그샵 론칭 PR','Launching ADERERROR’s Plug Shop at Shanghai IFC Mall'),
 content:()=>'<div class="store-wide">'+img('ifc-wide',L('상하이 IFC 몰 아더에러 매장 전경','Panorama of the Shanghai IFC store'))+'</div>'+pair(img('ifc',L('상하이 IFC 몰 아더에러 입구','ADERERROR entrance at Shanghai IFC')),img('shanghai',L('아더에러 상하이 매장 전경','The Shanghai storefront from the mall')))+
 detail(L('아더에러 공식 인스타그램의 오픈 소식','Opening coverage on ADERERROR’s Instagram'),link('https://www.instagram.com/p/DY6QwMckS59/',L('상하이 IFC 몰 인스타그램 포스트','Shanghai IFC Instagram post'))+'<br>'+link('https://www.instagram.com/reel/DWNucJ-EQeN/',L('상하이 IFC 몰 릴스','Shanghai IFC Reel')))
 }
];
const offerings=()=>[
 [L('해외 콘텐츠와 크리에이터 협업','Content and creator partnerships'),
 L('해외 고객에게 매장이나 서비스를 처음 소개할 때','When you need to introduce your service to an international audience'),
 L('방문 전에 고객이 궁금해하는 내용을 찾아 영문 릴스와 카드뉴스로 만듭니다. 크리에이터 섭외부터 촬영 가이드, 게시 일정, 구글 리뷰 활용까지 맡습니다.','I turn visitors’ questions into English Reels and carousels. I also handle creator outreach, shoot briefs, scheduling and adapting Google reviews for social media.'),
 L('월간 콘텐츠 캘린더, 촬영·편집본, 게시물별 성과 리포트','Editorial calendar, edited content and post-level reporting'),0],
 [L('브랜드 전략과 론칭','Brand strategy and launch'),
 L('새 브랜드를 알리고 첫 고객을 모집할 때','When you need a name, a message and a plan to reach your first customers'),
 L('고객이 브랜드를 고르는 기준에서 출발해 이름과 로고, 브랜드 내러티브를 정합니다. 고객군별 메시지를 쓰고 파트너 모집 순서와 채널별 실행 계획을 세웁니다.','I look at how people choose between brands, then shape the name, logo and brand narrative. I plan when to recruit partners and which channels to use for each audience.'),
 L('브랜드 가이드, 고객별 광고 문안, 론칭 일정과 매체 계획','Brand guidelines, audience-specific copy, launch schedule and media plan'),1],
 [L('글로벌 CRM과 이커머스','Global CRM and e-commerce'),
 L('상품을 살펴본 고객이 구매 전에 떠날 때','When shoppers browse a product and leave before checkout'),
 L('어떤 상품을 보고 저장했는지에 따라 이메일과 앱 알림을 다르게 보냅니다. 시장별 검색어와 쇼핑 방식에 맞춰 상품 설명과 구매 동선도 다듬습니다.','I tailor email and app messages to what shoppers view and save. I adapt product descriptions and the shopping experience to how people search and buy in each market.'),
 L('고객군별 발송 시나리오, 메시지 시안, 구매 전환 분석','Audience segments, sample messages, automation flows and conversion analysis'),2],
 [L('글로벌 론칭 PR','Global Launch PR'),
 L('해외에서 새 매장이나 브랜드를 론칭할 때','When opening a store or launching a brand abroad'),
 L('현지 미디어에 소개할 이야기를 정하고 보도자료를 작성합니다. 현지 파트너와 함께 미디어 초청, 크리에이터 시딩, 오픈 행사를 운영합니다.','I develop the press angle and write the release. I work with local partners on press invitations, creator seeding and opening events.'),
 L('보도자료, 초청 명단, 시딩 계획, 행사 운영안','Press release, guest list, creator seeding plan and event schedule'),4]
];
const stages=()=>[
 [L('목표 정하기','Define the brief'),L('브랜드 링크와 현재 고민을 보내주세요. 고객이 어디서 망설이는지 살펴보고 먼저 해결할 문제를 정합니다.','Share your brand link and current challenge. We identify where customers hesitate and decide which problem to tackle first.'),L('목표 고객과 우선 과제','Audience and priority')],
 [L('방향과 범위 합의','Agree on a plan'),L('핵심 메시지와 작업 예시를 제안합니다. 제작 범위와 일정, 비용, 성과를 판단할 지표를 함께 확인합니다.','I propose a message and examples. We agree on deliverables, schedule, fees and how we will judge the work.'),L('제안서와 견적 검토','Review the proposal and quote')],
 [L('제작과 공개','Create and launch'),L('첫 시안에서 방향을 확인하고 의견을 반영합니다. 공개할 문구와 이미지, 링크는 최종 승인 후 발행합니다.','You review a first draft, I make revisions and we check the copy, images and links. We publish after final approval.'),L('초안 검토와 최종 승인','First draft and final approval')],
 [L('결과와 다음 실험','Review and refine'),L('작업물과 운영 가이드를 전달합니다. 채널 운영을 맡은 경우 게시물과 고객군별 반응을 비교해 다음 실험을 제안합니다.','I hand over the work and usage notes. For ongoing campaigns, I compare responses across posts and customer groups and recommend what to test next.'),L('최종 자료와 운영 제안','Handover and recommendations')]
];
function caseBrief(id){
 const cases={
  ahead:{
   ask:L('서울 여행을 준비하는 해외 고객에게 헤드스파가 어떤 경험인지, 예약 전 어디서 확인할 수 있는지 알려야 했습니다.','Travellers planning a Seoul trip needed to see what a head spa visit involved and where to look before booking.'),
   line:L('서울을 찾는 여행자에게 헤드스파를 소개한 방법','How travellers discovered a Seoul head spa'),
   proof:L('90일간 인스타그램 조회수 '+aheadAccount.views+'회 · 비팔로워 조회 비중 '+aheadAccount.nonFollowers,aheadAccount.views+' Instagram views in 90 days · '+aheadAccount.nonFollowers+' from non-followers'),
   service:1,photo:'space'},
  adkok:{
   ask:L('처음 광고를 맡기는 사장님은 견적에 어떤 일이 포함되는지, 얼마를 더 팔아야 광고비를 회수할 수 있는지 판단하기 어렵습니다.','For a shop owner buying ads for the first time, it can be hard to tell what a quote covers or how many extra sales would pay for the campaign.'),
   result:L('브랜드 가이드와 파트너 모집 자료, 두 고객군별 문안과 매체 계획을 마련했습니다. 2027년 1월 중순 론칭 예정입니다.','I prepared brand guidelines, partner materials, audience-specific copy and a media plan for a mid-January 2027 launch.'),
   line:L('광고 선택의 주도권을 사장님에게','Giving business owners control over their advertising'),
   proof:L('이름과 로고 선정부터 브랜드 내러티브 수립과 론칭 전략까지 · 2027년 1월 중순 론칭 예정','Naming, logo selection, brand narrative and launch strategy · Launch planned for mid-January 2027'),
   service:2,photo:'gk-mark'},
  myth:{
   ask:L('중국에서는 위챗에서 본 컬렉션을 바로 구매할 수 있어야 했습니다. 글로벌 이메일 캠페인에서는 관심 상품을 저장한 고객이 다시 방문할 시점을 찾는 게 과제였습니다.','Shoppers needed a way to browse collections in WeChat. Across markets, customers who saved a product also needed a reason to come back.'),
   result:L('중국 시장 구매 전환율은 전년 대비 30% 상승했습니다. 별도 리타기팅 캠페인의 구매 전환율은 전년 대비 20% 상승했습니다.','Conversion in China rose 30% year over year. In a separate retargeting programme, conversion rose 20% year over year.'),
   line:L('위챗 스토어 론칭과 개인화 이메일','WeChat store launch and personalised emails'),
   proof:L('전년 대비 구매 전환율 상승 · 중국 시장 +30%, 리타기팅 +20%','Purchase conversion, year over year · China +30%, retargeting +20%'),
   service:3,photo:'ck1'},
  milli:{
   ask:L('미국 아마존에서 미스트를 찾는 고객이 미스트 두 개 세트와 앰플이 포함된 세트를 쉽게 구별해야 했습니다.','US shoppers needed to tell a two-mist set from a bundle that included an ampoule.'),
   result:L('두 세트의 영문 상품명과 상세 설명을 정리하고, 미국 아마존 상품 검색 광고 운영을 지원했습니다.','I revised the US titles and product descriptions for both bundles and supported Amazon search advertising.'),
   line:L('두 가지 미스트 세트의 차이를 상품명에 담은 방법','Making the difference between two skincare sets clear in search'),
   proof:L('미국 아마존 상품명과 상세 페이지 현지화 · 검색 광고 운영 지원','US Amazon titles, product copy and paid search support'),
   service:3,photo:'shop'},
  ader:{
   ask:L('아더에러의 중국 첫 플러그샵이 상하이 IFC 몰에 문을 열었습니다. 한국 본사와 중국 현지 PR 에이전시 사이에서 론칭 PR을 이끌고 현장 행사를 운영했습니다.','ADERERROR opened its first Plug Shop in China at Shanghai IFC Mall. I led launch PR across the Korean headquarters and the local agency in China and ran the opening event on site.'),
   result:L('서울에서는 26SS 프레스데이와 신사 플래그십 행사의 초청 대상과 참석 일정을 관리하고 현장 진행을 맡았습니다. 신생 아이웨어 브랜드의 초기 포지셔닝과 콘텐츠 방향을 정하는 작업에도 참여했습니다.','In Seoul, I managed invitations, RSVPs and on-site operations for the Spring/Summer 2026 press day and an event at the Sinsa flagship. I also helped shape the positioning and content strategy for a new eyewear brand.'),
   line:L('아더에러의 중국 첫 플러그샵을 알린 방법','Introducing ADERERROR’s first Plug Shop in China'),
   proof:L('상하이 IFC 몰 론칭 PR · 미디어 초청과 샤오홍슈 캠페인','Shanghai IFC Mall launch PR · Press outreach and a Xiaohongshu campaign'),
   service:4,photo:'ifc'}
 };
 return cases[id];
}
// A project-specific editorial brief, shown before the work and source material.
function fieldNotes(id){
 const stories={
  ahead:{
   photo:'ahead',alt:L('어헤드의 핑크 타월 캠페인','The AHEAD pink towel campaign'),
   role:L('해외 마케팅 · 콘텐츠 기획과 제작 · 크리에이터 섭외','International marketing, content production and creator partnerships'),
   context:L('2026년 9월부터 · 서울을 찾는 해외 여행자','Since September 2026 · International visitors to Seoul'),
   question:L('여행 일정에 헤드스파를 넣는 순간은 언제일까?','When does a head spa make it onto a travel itinerary?'),
   steps:[
    [L('서울 여행을 준비하는 사람에게 먼저 건넬 정보','What travellers look for before visiting Seoul'),
     L('해외 방문객의 후기를 읽으며, 여행 일정을 짜는 사람과 이미 헤드스파를 알아보는 사람이 궁금해하는 내용을 나눴습니다. 여행을 준비할 때 저장해 둘 만한 11월 서울 버킷리스트를 기획하고, 한국 약국과 다이소에서 찾을 수 있는 두피 관리 제품을 릴스로 소개했습니다.','Reading international visitors’ reviews, I separated questions about planning a trip from questions about a first head spa visit. For travellers still building an itinerary, I put together a November bucket list for Seoul and planned Reels about scalp care finds in Korean pharmacies and Daiso.')],
    [L('방문을 고민할 때는 경험을 구체적으로','Show what a first visit feels like'),
     L('직접 만든 영상과 크리에이터의 체험기에 서로 다른 역할을 줬습니다. 매주 매장에서 촬영한 장면을 골라 ASMR 릴스로 엮었습니다. 눈을 가리는 순간부터 물소리와 손길에 집중할 수 있도록 구성했습니다. 협업 영상에서는 커플이 함께 방문한 날처럼, 각자가 이곳을 찾은 이유를 자기 언어로 들려주도록 했습니다.','I gave studio content and creator stories different jobs. Weekly shoots let me capture the eye mask, the sound of water and the movement of hands for an ASMR Reel. Creators put the experience in their own words, including one couple who turned their visit into a date.')],
    [L('두 협업 릴스가 1,041회 공유됐습니다','Two collaborations, 1,041 shares'),
     L('11월 17일에 올린 @pada_heli의 데이트 영상은 약 63만 회 재생되고 792회 공유됐습니다. 12월 2일에 올린 @larissa__godoy_의 두피 확대 체험 영상은 조회수 약 25.3만 회, 좋아요 약 1.5만 개, 댓글 55개, 리포스트 394회, 공유 249회를 기록했습니다. 두 영상의 누적 조회수는 약 88.3만 회입니다.','The head spa date by @pada_heli on 17 November drew about 630,000 views and 792 shares. The scalp close-up by @larissa__godoy_ on 2 December received about 253,000 views, 15,000 likes, 55 comments, 394 reposts and 249 shares. Together the two Reels drew about 883,000 views.')]
   ]},
  adkok:{
   photo:'gk-mark',alt:L('광고콕 브랜드 로고','Gwanggokok brand mark'),
   role:L('브랜딩과 마케팅 전략 총괄 · 이름과 로고 선정 · 브랜드 내러티브 수립','Brand and marketing strategy lead, naming, logo selection and brand narrative'),
   context:L('2027년 1월 중순 론칭 예정 · 소상공인과 광고대행사','Launch planned for mid-January 2027 · Business owners and agencies'),
   question:L('사장님의 첫 요청서에 여러 제안이 오려면?','How can the first brief attract competing proposals?'),
   steps:[
    [L('사장님이 고르는 순간에서 출발한 이름','Name the moment of choice'),
     L('사장님이 처음 요청서를 쓰고 대행사들의 제안을 비교하는 과정을 따라가 봤습니다. 여러 제안 중 내 가게에 맞는 한 곳을 ‘콕’ 고르는 순간에 주목해 이름을 정했고, 그 한 글자를 노란 사각형으로 강조한 로고를 선택했습니다.','I followed the path from writing a first brief to comparing proposals. The name comes from the Korean word “콕”, the moment a shop owner singles out the right agency. I chose a logo that puts that syllable inside a yellow square.')],
    [L('두 고객이 같은 요청서를 보는 방식','Write the pitch from both sides of the brief'),
     L('사장님에게 요청서는 같은 조건으로 비용과 업무 범위를 비교하는 기준입니다. 대행사에게는 이미 광고가 필요한 고객과 만나는 출발점입니다. 이 차이를 기준으로 사장님용 광고 문안에는 선택의 기준을, 대행사 모집 문안에는 영업 전화를 줄이고 실제 요청에 제안할 기회를 담았습니다.','For an owner, one brief makes fees and scope comparable. For an agency, it signals that a prospect already needs help. I wrote owner-facing copy around choosing a proposal and recruitment copy around responding to real demand with less cold outreach.')],
    [L('대행사를 먼저 모집한 이유','Recruit agencies before inviting the first brief'),
     L('사장님이 첫 요청서를 올려도 제안이 한 건뿐이면 비용과 업무 범위를 비교할 수 없습니다. 그래서 정식 론칭에 앞서 대행사 사전 입점을 기획했습니다. 신청 전에 가장 궁금할 요청 유형과 수수료, 초기 혜택을 먼저 보여주고 그 아래에 신청서를 배치했습니다.','One reply gives an owner little to compare. I planned agency recruitment ahead of the public launch. The application page answers questions about types of requests, fees and early benefits before asking an agency to sign up.')]
   ]},
  myth:{
   photo:'ck1',alt:L('마이테레사와 캘빈클라인 컬렉션 캠페인','Calvin Klein Collection campaign for Mytheresa'),
   role:L('글로벌 CRM 매니저 · 위챗 스토어 론칭 · 리타기팅 프로젝트 PM','Global CRM Marketing Manager · WeChat store launch · Retargeting project lead'),
   context:L('중국 이커머스 · 글로벌 이메일과 앱 메시지','China e-commerce · Global email and app messaging'),
   question:L('고객이 눈여겨본 상품을 언제 다시 보여줄까?','How do you bring a shopper back to a piece they noticed?'),
   steps:[
    [L('위챗에서 본 컬렉션을 바로 둘러보도록','Keep the collection within reach on WeChat'),
     L('중국 고객이 공식 계정에서 컬렉션 소식을 읽고 상품을 다시 검색해야 하는 단계를 줄이고 싶었습니다. 현지 개발사와 미니 프로그램을 열고, 콘텐츠에서 상품을 탐색하고 결제하는 순서를 설계했습니다. 구매 단계에 맞춰 위챗과 문자, 앱 알림의 역할도 나눴습니다.','I wanted readers of the official WeChat account to find the featured collection without searching for it again. With a local development partner, I launched the Mini Program and mapped the route from story to product to checkout. I assigned WeChat, SMS and app messages to different stages of that journey.')],
    [L('컬렉션을 처음 알리는 메일의 기준','Decide who should see the collection first'),
     L('캘빈클라인 컬렉션의 가을 시즌 선공개는 발송 대상과 시점이 중요했습니다. 100만 명 이상이 구독하는 뉴스레터에서 대상 고객군을 정하고 SAP Emarsys로 발송을 자동화했습니다. 메일을 열어본 비율과 실제 구매로 이어진 비율은 따로 확인했습니다.','For the Calvin Klein Collection fall preview, I selected an audience from a newsletter base of over a million subscribers and scheduled the send in SAP Emarsys. I tracked opens and purchases separately to distinguish initial interest from conversion.')],
    [L('관심 상품의 재고가 바뀐 순간','Use a change in stock as the reason to return'),
     L('미국의 Wunderkind와 진행한 프로젝트에서는 위시리스트, 상품 조회, 장바구니 이탈 기록을 재고 데이터에 연결했습니다. 품절됐던 상품이 돌아온 고객과 마지막 한 점을 살 수 있는 고객에게 다른 메시지가 가도록 설계하고, 각 메일에 해당 상품 사진과 구매 링크가 자동으로 들어가게 했습니다.','I led a separate project with Wunderkind that connected wishlist, browsing and cart data with inventory. A restock and a final unit each triggered a different message, populated with the relevant product image and a direct shopping link.')]
   ]},
  milli:{
   photo:'shop',alt:L('미스트와 앰플을 함께 소개한 밀리밀리 아마존 스토어','The mist and ampoule bundle on MILLIMILLI’s Amazon storefront'),
   role:L('영문 상품명과 상세 설명 기획 · 검색 광고 운영 지원','English merchandising copy and paid search support'),
   context:L('미국 · 아마존 뷰티 카테고리','United States · Amazon Beauty'),
   question:L('같은 미스트가 든 두 세트, 고객은 무엇으로 구분할까?','What tells two sets apart when both contain the same mist?'),
   steps:[
    [L('검색 결과에서는 수량과 조합이 먼저','Make the contents clear in search'),
     L('두 상품 모두 미스트가 포함돼 있어 제품 이름만 읽으면 차이가 잘 드러나지 않았습니다. 미국 고객이 검색하는 영문 표현을 반영하고, 미스트 두 개를 묶은 상품에는 수량이, 앰플을 더한 상품에는 조합이 보이도록 상품명을 정리했습니다.','Both listings started with the same product. I used the terms US shoppers searched for and made the distinction visible in the title itself. One title called out the double pack, the other named the ampoule alongside the mist.')],
    [L('상세 페이지에서는 쓰는 방법이 먼저','Explain the routine on the product page'),
     L('미스트를 매일 쓰는 사람에게는 같은 제품이 두 개 들어 있다는 점이, 앰플을 함께 찾는 사람에게는 두 제품의 쓰임이 중요했습니다. 각 설명의 첫 부분에 구성과 용도를 나란히 놓고, 검색 광고 운영도 지원했습니다.','A daily mist user might want a spare, while someone shopping for an ampoule needs to know how the two products work together. I led each description with the contents and the intended routine, then supported the search ads for both listings.')]
   ]},
  ader:{
   photo:'ifc',alt:L('상하이 IFC 몰 아더에러 매장 입구','The ADERERROR entrance at Shanghai IFC'),
   role:L('론칭 PR 리드 · 미디어 초청 · 현장 행사 운영','Launch PR lead, press outreach and event operations'),
   context:L('상하이 IFC 몰 플러그샵 오픈','Plug Shop opening at Shanghai IFC Mall'),
   question:L('중국 첫 플러그샵을 현지 미디어와 고객에게 어떻게 소개할까?','How could we introduce the Plug Shop to Shanghai’s press and shoppers?'),
   steps:[
    [L('보도자료에 담은 상하이의 상징','A local story for the press'),
     L('상하이의 시화인 백목련을 모티프로 한 조명 작품을 보도자료에서 소개했습니다. 한국어 원고를 바탕으로 영문과 중문 문안을 다듬고, 현지 PR 에이전시와 배포 일정을 조율했습니다.','I wrote the press release around the white magnolia, Shanghai’s city flower, and how it inspired the lighting installation in the store. I adapted the Korean copy for English and Chinese readers and coordinated distribution with the local PR agency.')],
    [L('미디어 초청부터 현장 안내까지','From invitations to the press tour'),
     L('중국 현지팀과 초청할 미디어를 선정하고 매체별 참석 여부와 방문 시간을 관리했습니다. 행사 당일에는 기자들이 공간과 컬렉션을 함께 살펴볼 수 있도록 매장 투어를 준비하고 현장 안내를 맡았습니다.','I worked with the China team to select press outlets, confirm RSVPs and schedule visits. At the opening, I helped organise the store tour and welcomed journalists on site.')],
    [L('크리에이터 시딩과 샤오홍슈 광고','Creator seeding and paid media on Xiaohongshu'),
     L('중국 패션 크리에이터와 소비자 리뷰어를 선정해 협업을 제안하고 시딩을 진행했습니다. 샤오홍슈에서는 오픈 소식을 알리는 유료 캠페인을 운영하고 게시물의 노출과 저장, 공유 반응을 분석했습니다.','I selected and contacted fashion creators and product reviewers in China for seeding collaborations. I ran a paid Xiaohongshu campaign for the opening and reviewed impressions, saves and shares.')]
   ]}
 };
 return stories[id];
}

function caseSummary(p){
 const info=caseBrief(p.id),notes=fieldNotes(p.id);
 const cover='<header class="story-cover cover-'+p.id+'"><div class="cover-copy">'+
  '<h2 id="project-title">'+p.name()+'</h2>'+
  '<h3>'+p.headline()+'</h3><p>'+info.ask+'</p>'+
  '<dl><div><dt>'+L('담당','My role')+'</dt><dd>'+notes.role+'</dd></div>'+
  '<div><dt>'+L('프로젝트','Scope')+'</dt><dd>'+notes.context+'</dd></div></dl>'+
  (p.id==='ahead'?feedLinks():p.id==='myth'?'<div class="feed-links"><button type="button" id="open-retarget" aria-controls="retargeting">'+L('리타기팅 전환율 +20% 사례 보기','Retargeting case study · +20%')+' <span aria-hidden="true">↓</span></button></div>':'')+'</div>'+
  '<figure>'+img(notes.photo,notes.alt)+'</figure></header>';
 const strategy='<section class="decision-story"><div class="story-prompt">'+
  '<h3>'+L('전략과 실행','Strategy & execution')+'</h3><p>'+notes.question+'</p></div>'+
  '<div class="story-steps">'+notes.steps.map(([title,copy])=>
   '<section><h4>'+title+'</h4><p>'+copy+'</p></section>').join('')+'</div></section>';
 const label=p.id==='ader'?L('그 밖의 프로젝트','Other projects'):p.id==='adkok'?L('론칭 준비','Launch status'):p.id==='milli'?L('작업 결과','Deliverables'):L('성과','Results');
 return cover+strategy+(p.id==='ahead'?'':'<div class="story-result"><h3>'+label+'</h3><p>'+info.result+'</p></div>');
}
function visualRow(p,i){
 const b=caseBrief(p.id);
 return '<button class="work-row row-'+p.id+'" data-project="'+i+'" aria-haspopup="dialog"><span class="case-image">'+img(b.photo,'')+'</span><span class="row-caption"><b class="row-name">'+p.name()+'</b><span class="row-type">'+p.type()+'</span></span><span class="case-result"><b>'+b.line+'</b><span>'+b.proof+'</span></span><svg class="open-icon" aria-hidden="true"><use href="#plus"/></svg></button>'
}

const mailAddress='hyeonhuij918@gmail.com';
function setBrief(value){
 const request=$('#request');
 request.value=String(value);
 const choice=offerings()[Number(value)-1];
 const title=choice?choice[0]:L('프로젝트','Project');
 const prompt=[
  L('지금 해결하고 싶은 문제','Current challenge'),
  L('관심 있는 시장과 채널','Target market and channels'),
  L('론칭할 서비스와 주요 고객','Service and target audience'),
  L('운영 중인 스토어와 CRM 채널','Current store and CRM channels'),
  L('론칭할 브랜드와 대상 시장, 오픈 일정','Brand, target market and launch date')
 ][+value];
 const list=[L('브랜드명과 링크','Brand and website'),prompt,L('원하는 결과','Desired outcome'),L('희망 일정','Timeline'),L('예산 범위 (선택)','Budget range (optional)')];
 const subject=L('[협업 문의] '+title,'Enquiry · '+title);
 const body=L('안녕하세요, 정현희 님.\n'+title+' 관련 협업을 문의드립니다.','Hello Jae,\nI’d like to discuss a project with you.')+'\n\n'+list.map(x=>x+'\n').join('\n');
 $('#email-draft').href='mailto:'+mailAddress+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
}
function contactFor(value){
 setBrief(value);
 if(modal.open)modal.close();
 const contact=$('#contact');
 window.requestAnimationFrame(()=>{contact.scrollIntoView({block:'start'});$('#request').focus({preventScroll:true})});
}
function creatorPhones(){
 const videos=creatorTikToks();
 const {creator,url:reel}=topReels.find(r=>r.creator==='pada_heli');
 const phones=[
  videos.find(([key])=>key==='tt-celia'),
  ['pada-heli',reel,'@'+creator],
  videos.find(([key])=>key==='tt-desiree')
 ];
 return '<span class="creator-strip">'+phones.map(([key,url,handle])=>{
  const ig=key==='pada-heli';
  const label=L(handle+(ig?' 인스타그램 릴스':' 틱톡 영상')+' 새 탭에서 열기',
                'Open '+handle+(ig?' Instagram Reel':' TikTok video')+' in a new tab');
  return '<a href="'+url+'" target="_blank" rel="noopener noreferrer" aria-label="'+label+'">'+
         img(key,'')+'<span aria-hidden="true" class="video-hint">'+(ig?'Reels':'TikTok')+'</span></a>';
 }).join('')+'</span>';
}
function serviceArtwork(i){
 const artwork=[
  i===0?creatorPhones():'',
  '<span class="identity-set"><span>'+img('ad-bi','')+'</span><span></span><span>'+img('gk-mark','')+'</span></span>',
  '<span class="shop-set"><span><b>MYTHERESA</b>'+img('ck3','')+'</span><span>'+img('edit','')+'</span></span>',
  '<span class="ader-prints"><span>'+img('shanghai','')+'<b>SHANGHAI IFC</b></span><span>'+img('ifc','')+'<b>ADERERROR</b></span></span>'
 ];
 return '<span class="stage-art">'+artwork[i]+'</span>';
}
function servicePanel([name,need,scope,deliver,example],i){
 const title=projects[example].name();
 const caseTitle=title+L(' 사례 보기',' case study');
 const link=' type="button" data-case="'+example+'" aria-haspopup="dialog"';
 return '<article '+(projects[example].id==='ader'?'id="creative" ':'')+'class="offer-panel service-'+projects[example].id+'"><div class="offer-paper">'+
   '<div class="offer-body"><h3>'+name+'</h3><strong>'+need+'</strong><p>'+scope+'</p>'+
   '<p class="takeaway"><b>'+L('결과물','Deliverables')+'</b>'+deliver+'</p>'+
   '<div><button class="action"'+link+'>'+caseTitle+'</button>'+
   '<button type="button" class="offer-ask" data-service="'+(i+1)+'">'+L('이 업무 문의하기','Ask about this service')+'</button></div></div>'+
   (projects[example].id==='ahead'
    ? '<div class="art-window" role="group" aria-label="'+L('크리에이터 협업 영상','Creator videos')+'"><span>'+serviceArtwork(i)+'</span></div>'
    : '<button class="art-window"'+link+' aria-label="'+caseTitle+'" tabindex="-1"><span aria-hidden="true">'+serviceArtwork(i)+
      '<span class="art-focus">View</span></span></button>')+'</div></article>';
}
// Four actual AHEAD samples illustrate the stages of a single engagement.
function renderProcess(){
 const samples=[
  '<div class="stage-picture room">'+img('space',L('어헤드 서울 리셉션','AHEAD Seoul reception'))+'<b>'+L('서울 여행을 준비하는 고객은<br>방문 전에 무엇이 궁금할까?','What would travellers like to know<br>before visiting a Seoul head spa?')+'</b></div>',
  '<div class="stage-picture frames">'+['tt-celia','pada-heli','tt-desiree'].map(k=>img(k,'')).join('')+'</div>',
  '<div class="stage-picture cuts">'+['ritual','light','lather'].map(k=>img(k,'')).join('')+'</div>',
  '<div class="stage-picture performance"><strong>'+L('릴스별 조회수','Views per Reel')+'</strong>'+topReels.slice(0,3).map(r=>'<span><span>'+L(r.ko,r.en)+'</span><b>'+reelViews(r.views)+'</b></span><i style="--length:'+100*r.views/topReels[0].views+'%"></i>').join('')+'</div>'
 ];
 const samplesText=[L('해외 방문객을 위한 콘텐츠 기획','Content brief for visitors from abroad'),L('인스타그램과 틱톡 크리에이터 협업','Instagram and TikTok creator collaborations'),L('헤드스파 ASMR 릴스의 세 장면','Three frames from a head spa ASMR Reel'),L('인스타그램 릴스 3편의 누적 조회수 · 2026년 11–12월 게시','Lifetime views of three Reels · Published Nov–Dec 2026')];
 $('#steps').innerHTML=stages().map(([stage,body,review],i)=>
 '<li><h3>'+stage+'</h3><div class="process-content"><figure>'+samples[i]+'<figcaption>AHEAD SEOUL · '+samplesText[i]+'</figcaption></figure><p>'+body+'</p><span class="stage-check">'+review+'</span></div></li>').join('');
 const reel=$('.photo-run');
 if(!reel.firstElementChild){
  const frames=['ck1','ahead','ifc','ck2','space','ck3'].map(k=>img(k,'')).join('');
  reel.innerHTML='<div>'+frames+'</div>';
 }
 window.dispatchEvent(new Event('stagesready'));
}
function updateMain(){
 if(inBrowser)featureCover();
 if(!inProjects)$('#offers').innerHTML=offerings().map(servicePanel).join('');
 if(typeof window.getComputedStyle==='function'){
  $$('.art-window').forEach(target=>{
   target.onpointermove=e=>{
    if(e.pointerType!=='mouse'||$('#work').classList.contains('still'))return;
    const b=target.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
    target.style.setProperty('--tx',x*100+'%');
    target.style.setProperty('--ty',y*100+'%');
    target.style.setProperty('--pitch',(0.5-y)*18+'deg');
    target.style.setProperty('--yaw',(x-.5)*24+'deg');
   };
   target.onpointerleave=()=>{target.removeAttribute('style')};
  });
  window.dispatchEvent(new Event('servicepanels'));
 }
 if(inProjects)renderProcess();
 $$('[data-case]').forEach(b=>b.onclick=()=>openStory(+b.dataset.case,b));
 $$('[data-service]').forEach(b=>b.onclick=()=>contactFor(b.dataset.service));
 setBrief($('#request').value||0);
 $('#menu').setAttribute('aria-label',L('메뉴','Menu'));
}
function menuState(open){
 $('#primary').setAttribute('data-expanded',String(open));
 $('#menu').setAttribute('aria-expanded',String(open));
}
$('#menu').onclick=()=>menuState($('#menu').getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menuState(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#menu').getAttribute('aria-expanded')==='true'){menuState(false);$('#menu').focus()}});
$('#request').onchange=e=>setBrief(e.target.value);


const career=[
 ['Freelance',()=>L('브랜드 마케팅 컨설턴트','Brand Marketing Consultant'),()=>L('2026.09 – 현재','Sep 2026 – Present')],
 ['ADERERROR',()=> 'Brand Marketing & PR',()=> '2026.02 – 2026.08'],
 ['LuxExperience',()=> 'Global CRM',()=> '2025.06 – 2026.01'],
 ['Mytheresa',()=> 'CRM Marketing Manager',()=> '2021.03 – 2025.06'],
 ['Mytheresa',()=> 'Client Relations',()=> '2018.06 – 2021.02']
];
const fan=$('#fan'),modal=$('#project'),story=$('#story'),shelf=$('#bookshelf');
const wrap=i=>(i%projects.length+projects.length)%projects.length;
const cover=p=>'<span class="binding" aria-hidden="true">'+
 '<span class="board"></span><span class="spine"><span>'+p.name()+'</span>'+icon('spark')+'</span>'+
 '<span class="paper fore"></span><span class="paper crown"></span><span class="paper foot"></span>'+
 '<span class="front '+p.id+'">'+img(p.asset,'')+(p.id==='myth'?'<strong>MYTHERESA</strong>':'')+'</span>'+
 '</span>';
const prints=projects.map((p,i)=>{
 const el=document.createElement('button');
 el.type='button';el.className='print book-'+p.id;el.innerHTML=cover(p);
 el.onclick=e=>{
  if(e.detail && performance.now()<suppressClick)return;
  if(i===selected)openStory(i,el);
  else select(i);
 };
 fan.append(el);return el;
});
function select(i){
 selected=wrap(i);
 prints.forEach((el,j)=>{
  const d=wrap(j-selected+2)-2,p=projects[j];
  // Move a wrapping title behind the others so it never cuts across the center.
  el.dataset.cross=String(Math.abs(Number(el.dataset.pos)-d)>2);
  el.dataset.pos=d;
  el.setAttribute('aria-label',p.name()+L(d?' 선택':' 책 열기',d?' · Select':' · Open book'));
  el.setAttribute('aria-pressed',String(d===0));
  if(d)el.removeAttribute('aria-haspopup');else el.setAttribute('aria-haspopup','dialog');
 });
 const p=projects[selected], brief=caseBrief(p.id);
 shelf.dataset.active=p.id;
 $('#current b').textContent=p.name();$('.category').textContent=p.type();
 $('#current').setAttribute('aria-live','polite');
 $('#selected-info strong').textContent=brief.line;
 const proof=$('#selected-info span');
 const parts=brief.proof.split(' · ');
 if(parts.length===2){
  const dot=document.createElement('i');
  dot.className='proof-break';dot.textContent=' · ';
  proof.replaceChildren(parts[0],dot,parts[1]);
 }else proof.textContent=brief.proof;
 $('#current').setAttribute('aria-label',p.name()+L(' 프로젝트 보기',' · View project'));
 $$('#positions i').forEach((node,j)=>node.dataset.selected=String(j===selected));
}
function switchView(list){
 shelf.hidden=list;
 $('#rows').hidden=!list;
 $('#books-view').setAttribute('aria-pressed',String(!list));
 $('#list-view').setAttribute('aria-pressed',String(list));
}
$('#books-view').onclick=()=>switchView(false);
$('#list-view').onclick=()=>switchView(true);
function localize(){
 document.documentElement.lang=lang;
 if(inBrowser){
  $$('a[data-switch]').forEach(a=>{
   const raw=a.dataset.switch,parts=raw.split('#'),dest=parts[0];
   if(dest==='./')return;
   const en=lang==='en'?(dest.includes('?')?'&lang=en':'?lang=en'):'';
   a.setAttribute('href',dest+en+(parts.length===2?'#'+parts[1]:''));
  });
 }
 motionLabel();
 document.title=(inProjects?'Selected work · ':'')+L('정현희 Jae Jeong — 글로벌 브랜드 마케팅 · CRM','Jae Jeong — Global Brand Marketing & CRM');
 $$('[data-ko]').forEach(el=>el.textContent=el.dataset[lang]);
 $$('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
 $('.display-choice').setAttribute('aria-label',L('프로젝트 보기 방식','Project view'));
 $('#books-view').setAttribute('aria-label',L('3D 보기','3D view'));
 $('#list-view').setAttribute('aria-label',L('목록 보기','List view'));
 shelf.setAttribute('aria-label',L('프로젝트 모음','Project collection'));
 $('#prev').setAttribute('aria-label',L('이전 프로젝트','Previous project'));
 $('#next').setAttribute('aria-label',L('다음 프로젝트','Next project'));
 $('#copyMail').setAttribute('aria-label',L('이메일 주소 복사','Copy email address'));
 $('#career').innerHTML=career.map(([a,b,c])=>'<div class="position"><strong>'+a+'</strong><time>'+c()+'</time><small>'+b()+'</small></div>').join('');
 $('#rows').innerHTML=projects.map(visualRow).join('');
 updateMain();
 $$('.work-row').forEach(el=>el.onclick=()=>openStory(+el.dataset.project,el));
 select(selected);
 if(modal.open)renderStory(true);
}
function showDeck(){
 const box=$('.deck-window'),tpl=$('#editorial').content;
 const style=tpl.querySelector('style');
 const items=[...tpl.querySelectorAll('section')].map(section=>{
  const host=document.createElement('div');host.className='slide-host';box.append(host);
  const root=host.attachShadow({mode:'open'});root.append(style.cloneNode(true),section.cloneNode(true));return host;
 });
 const [back,next]=$$('.deck-window + .slide-nav button');
 const width=()=>items[1].offsetLeft-items[0].offsetLeft;
 const step=dir=>box.scrollBy({left:dir*width()});
 function sync(){
  const i=Math.max(0,Math.round(box.scrollLeft/width()));
  const visible=Math.round(box.clientWidth/width());
  $('.deck-window + .slide-nav span').textContent=(i+1)+(visible>1?'–'+Math.min(i+visible,items.length):'')+' / '+items.length;
  back.disabled=box.scrollLeft<2;next.disabled=box.scrollLeft+box.clientWidth>=box.scrollWidth-2;
 }
 function resize(){box.style.setProperty('--scale',items[0].getBoundingClientRect().width/1080);sync()}
 resizeSlides=new ResizeObserver(resize);resizeSlides.observe(box);resize();
 box.onscroll=sync;back.onclick=()=>step(-1);next.onclick=()=>step(1);
 box.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}};
}
// The feeds stay mounted when navigation replaces a case study or its translations.
const reels=$('#ahead-reels'),reviews=$('#ahead-reviews'),workSamples=$('#ahead-work');
const feedLinks=()=>'<div class="feed-links"><button type="button" id="show-reels" aria-controls="ahead-reels">'+L('릴스 보기','View Reels')+'</button><button type="button" id="show-social" aria-controls="social-selection">'+L('자체 기획 · 틱톡 협업','Original posts & TikTok')+'</button><button type="button" id="show-reviews" aria-controls="ahead-reviews">'+L('구글 리뷰 보기','Read Google reviews')+'</button></div>';
function jumpToFeed(section,id){
 $(id).focus({preventScroll:true});
 section.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
}
function renderStory(keep=false){
 resizeSlides?.disconnect();
 const p=projects[selected],next=projects[wrap(selected+1)];
 const y=keep?modal.scrollTop:0,oldSlide=keep?$('.deck-window')?.scrollLeft:0;
 const ahead=p.id==='ahead';
 const oldTarget=keep&&$('#retargeting');
 const offset=oldTarget?oldTarget.getBoundingClientRect().top-$('.dialog-nav').getBoundingClientRect().bottom:null;
 story.innerHTML=caseSummary(p)+(ahead?instagramOverview():p.content());
 reels.hidden=reviews.hidden=!ahead;
 workSamples.innerHTML=ahead?p.content():'';
 stripWatcher.disconnect();initStrips();
 const service=caseBrief(p.id).service;
 $('#case-question').textContent=[null,L('해외 고객에게 어떤 이야기를 들려주고 싶으세요?','What would you like overseas customers to discover?'),L('새 브랜드를 어떤 고객에게 먼저 알리고 싶으세요?','Who should discover your launch first?'),L('고객은 구매 전 어디에서 망설이나요?','Where do your customers hesitate before buying?'),L('고객에게 가장 먼저 보여주고 싶은 장면은 무엇인가요?','What should customers see first?')][service];
 $('#case-contact').onclick=()=>contactFor(service);
 $('.story-end b').textContent=next.name();
 if(p.id==='myth')$('#open-retarget').onclick=showRetargeting;
 if(ahead){
  $('#show-reels').onclick=()=>jumpToFeed(reels,'#reels-label');
  $('#show-social').onclick=()=>jumpToFeed($('#social-selection'),'#social-selection');
  $('#show-reviews').onclick=()=>jumpToFeed(reviews,'#reviews-label');
  showDeck();
  if(oldSlide)$('.deck-window').scrollTo({left:oldSlide,behavior:'instant'});
 }
 $('.story-end').onclick=()=>{clearRetargetHash();select(selected+1);renderStory();$('#close').focus({preventScroll:true})};
 modal.scrollTop=y;
 if(offset!==null&&Math.abs(offset)<55)showRetargeting();
}
// Allow Elfsight media viewers mounted on body to appear above the project.
const setPageInert=state=>$$('body > header, body > main, body > footer').forEach(el=>el.inert=state);
function openStory(i,el){originButton=el;select(i);setPageInert(true);modal.show();renderStory();$('#close').focus({preventScroll:true})}
modal.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!e.target.closest('.feed-body'))modal.close()});
$('#close').onclick=()=>modal.close();
$('.dialog-nav a').onclick=()=>modal.close();
modal.onclose=()=>{clearRetargetHash();stripWatcher.disconnect();resizeSlides?.disconnect();story.replaceChildren();workSamples.replaceChildren();reels.hidden=reviews.hidden=true;setPageInert(false);if(originButton?.isConnected)originButton.focus({preventScroll:true})};
$('#prev').onclick=()=>select(selected-1);
$('#next').onclick=()=>select(selected+1);
$('#current').onclick=e=>openStory(selected,e.currentTarget);
$$('[data-lang]').forEach(el=>el.onclick=()=>{
 if(lang===el.dataset.lang)return;
 const section=$('#index'),old=section.getBoundingClientRect(),bar=$('body > header');
 const atGallery=inProjects&&old.top<innerHeight*.50 || (location.hash==='#index'&&old.top<innerHeight*.78);
 const retain=!modal.open && atGallery && old.bottom>innerHeight*.25;
 const anchor=old.top>innerHeight*.35?bar.offsetHeight:old.top;
 lang=el.dataset.lang;
 localize();
 if(retain){
  const align=()=>{
   const delta=section.getBoundingClientRect().top-anchor;
   if(Math.abs(delta)>1)window.scrollTo({top:window.scrollY+delta,behavior:'instant'});
  };
  align();
  window.requestAnimationFrame(()=>window.requestAnimationFrame(align));
 }

});
let start=null,suppressClick=0;
const motionOff=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const setTilt=(x,y)=>{
 fan.style.setProperty('--tilt',x+'deg');fan.style.setProperty('--pitch',y+'deg');
 fan.style.setProperty('--glint',(32+x*2)+'%');
};
function endGesture(e){
 if(!start||start.id!==e.pointerId)return;
 const dx=e.clientX-start.x,dy=e.clientY-start.y;
 start=null;fan.removeAttribute('data-drag');
 fan.style.setProperty('--pull','0px');setTilt(0,0);
 if(e.type!=='pointercancel'&&Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)*1.18){
  suppressClick=performance.now()+380;
  select(selected+(dx>0?-1:1));
 }
}
fan.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 start={id:e.pointerId,x:e.clientX,y:e.clientY};
});
fan.addEventListener('dragstart',e=>e.preventDefault());
fan.addEventListener('pointermove',e=>{
 if(motionOff()||!e.isPrimary)return;
 if(start&&start.id===e.pointerId){
  const dx=e.clientX-start.x;
  if(Math.abs(dx)>7&&Math.abs(dx)>Math.abs(e.clientY-start.y)){
   fan.dataset.drag='true';
   if(!fan.hasPointerCapture(e.pointerId))fan.setPointerCapture(e.pointerId);
   const pull=Math.max(-70,Math.min(70,dx*.46));
   fan.style.setProperty('--pull',pull+'px');setTilt(-pull*.21,0);
  }
 }else if(e.pointerType==='mouse'){
  const rect=fan.getBoundingClientRect();
  const x=Math.max(-1,Math.min(1,(e.clientX-rect.left-rect.width/2)/(rect.width*.28)));
  const y=Math.max(-1,Math.min(1,2*(e.clientY-rect.top)/rect.height-1));
  setTilt(x*14,-y*6);
 }
});
fan.addEventListener('pointerleave',()=>{if(!start)setTilt(0,0)});
window.addEventListener('pointerup',endGesture);
window.addEventListener('pointercancel',endGesture);
document.addEventListener('keydown',e=>{
 if(modal.open||shelf.hidden||e.target.closest('select,input,textarea')||e.altKey||e.metaKey||e.ctrlKey)return;
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 const rect=fan.getBoundingClientRect();
 if(!shelf.contains(document.activeElement)&&(rect.top>innerHeight||rect.bottom<0))return;
 e.preventDefault();select(selected+(e.key==='ArrowRight'?1:-1));
 if(fan.contains(document.activeElement))prints[selected].focus({preventScroll:true});
});
let noticeTimer;
$('#copyMail').onclick=async()=>{
 const a=$('.email a');let res;
 try{await navigator.clipboard.writeText(a.textContent);res=L('이메일 주소를 복사했어요.','Email address copied.')}
 catch{const r=document.createRange();r.selectNodeContents(a);const s=window.getSelection();s.removeAllRanges();s.addRange(r);res=L('선택한 이메일 주소를 복사해 주세요.','Copy the selected email address.')}
 $('#notice').textContent=res;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').textContent='',3000);
};
function highlight(){
 const ids=inProjects?['contact','about','process','index']:['contact','services'];
 const current=window.innerHeight+scrollY>=document.documentElement.scrollHeight-6?'contact':(ids.find(id=>$('#'+id).getBoundingClientRect().top<=innerHeight*.32)||(inProjects?'index':'services'));
 $$('nav a').forEach(el=>{if(el.hash==='#'+current)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')})
}
window.addEventListener('scroll',highlight,{passive:true});
// A manually paged cover. The image and byline always lead to the same case.
let coverIndex=0;
function featureCover(){
 if(inProjects)return;
 const pages=[
  ['myth','ck3',L('글로벌 CRM','Global CRM'),L('캘빈클라인 컬렉션 2025 가을 시즌 선공개 캠페인','Calvin Klein Collection, Fall 2025 preview')],
  ['ahead','ahead',L('콘텐츠 기획','Content strategy'),L('어헤드 서울 헤드스파 캠페인','AHEAD Seoul head spa campaign')],
  ['ader','ifc',L('글로벌 론칭 PR','Global Launch PR'),L('상하이 IFC 몰의 아더에러 매장','ADERERROR at Shanghai IFC')]
 ];
 const figure=$('.feature'),photo=$('.feature-open'),credit=$('.feature-credit');
 const last=$('.feature-prev'),next=$('.feature-next');
 last.setAttribute('aria-label',L('이전 표지','Previous cover'));
 next.setAttribute('aria-label',L('다음 표지','Next cover'));
 function show(index){
  coverIndex=(index+pages.length)%pages.length;
  const [id,key,role,alt]=pages[coverIndex],project=projects.findIndex(p=>p.id===id);
  const name=projects[project].name();
  figure.dataset.cover=id;
  if(photo.dataset.asset!==key){
   photo.dataset.asset=key;
   photo.innerHTML=img(key,alt);
   photo.firstElementChild.setAttribute('fetchpriority','high');
  }else photo.firstElementChild.alt=alt;
  credit.innerHTML='<b>'+name+'</b><span>'+role+'</span>';
  for(const el of [photo,credit]){
   el.setAttribute('aria-label',name+' · '+role+L(' 사례 보기',' case study'));
   el.onclick=()=>openStory(project,el);
  }
  $('.feature-nav span').textContent=String(coverIndex+1).padStart(2,'0')+' / '+String(pages.length).padStart(2,'0');
 }
 last.onclick=()=>show(coverIndex-1);
 next.onclick=()=>show(coverIndex+1);
 figure.onkeydown=e=>{
  if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
  e.preventDefault();e.stopPropagation();show(coverIndex+(e.key==='ArrowRight'?1:-1));
 };
 let touch=null;
 photo.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
 photo.ontouchcancel=()=>{touch=null};
 photo.ontouchend=e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
  touch=null;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.6){
   if(e.cancelable)e.preventDefault();
   show(coverIndex+(dx<0?1:-1));
  }
 };
 show(coverIndex);
}
function motionLabel(){
 const label=$('#work').classList?.contains('still')?L('움직임 재생','Play motion'):L('움직임 멈추기','Pause motion');
 const control=$('#band-control');
 control.setAttribute('aria-label',label);
 control.title=label;
}
function enableMotion(){
 const hero=$('#work'),header=$('body > header');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let paused=false,frame=0;
 const sync=()=>{
  frame=0;
  const y=window.scrollY;
  header.classList.toggle('scrolled',y>12);
 };
 const requestFrame=()=>{if(!frame)frame=window.requestAnimationFrame(sync)};
 function updateMotion(){
  $('#band-control').hidden=reduced.matches;
  hero.classList.toggle('still',paused||reduced.matches);
  motionLabel();sync();
 }
 $('#band-control').addEventListener('click',()=>{paused=!paused;updateMotion()});
 reduced.addEventListener?.('change',updateMotion);
 window.addEventListener('scroll',requestFrame,{passive:true});
 window.addEventListener('resize',requestFrame);
 updateMotion();
}
if(inBrowser)$$('a[href]').filter(a=>/^(?:services\.html|projects\.html|\?view=)/.test(a.getAttribute('href'))).forEach(a=>a.dataset.switch=a.getAttribute('href'));
localize();highlight();
if(inProjects){
 const openRetargetLink=()=>{
  if(location.hash==='#ahead'&&!modal.open)openStory(projects.findIndex(p=>p.id==='ahead'),$('#current'));
  if(location.hash!==retargetHash)return;
  if(!modal.open)openStory(projects.findIndex(p=>p.id==='myth'),$('#current'));
  showRetargeting();
 };
 window.addEventListener('hashchange',openRetargetLink);
 openRetargetLink();
}
if(typeof window.getComputedStyle==='function' && window.matchMedia && window.requestAnimationFrame)enableMotion();


