import {createEmailIntake} from './email-intake.js?v=20261104-2';
import {companyProductImage,companyProjects} from './company-media.js';
import {realWorkPhotosFor,productGalleryMarkup,setupProductPhotoGallery} from './product-photo-gallery.js?v=20261015-taquera-2';
import {surveyReviewFields,reviewedSurveys} from './survey-review.js?v=20261005-1';
import {renderCompany} from './company-admin.js?v=2';
import {belowCheckoutMinimum,minimumCheckoutMessage,submitOrderCheckout} from './order-checkout.js?v=20260930-checkout-3';
import {createMarketingDashboard} from './marketing-admin.js?v=20260924-1';
import {createCrmDashboard} from './crm-admin.js?v=20261104-email-intake';
import {createSiteSurveys} from './site-surveys.js?v=20261007-1';
import {createShop} from './shop.js?v=20261015-taquera-2';
import {createRewards} from './rewards.js?v=20260930-referrals-1';
import {createCheckoutProof,suggestedLines} from './checkout-proof.js?v=20261015-pack-checkout-1';

const state = {calcSequence:0, user:null, customer:null, csrf:'', catalog:null, jobs:[], job:null, jobTab:'overview', boardMode:'board',
  products:[], workflows:[], users:[], product:null, quote:null, selectedProduct:1, tasks:[], queueFilter:'available',
  wholesaleToken:localStorage.getItem('wholesale_token')||'', wholesaleName:localStorage.getItem('wholesale_name')||'', wholesaleEmail:localStorage.getItem('wholesale_email')||'', selectedCategory:sessionStorage.getItem('storefront_category')||'Storefront', reportTrendRange:'month', reportData:null};
let shop=null, rewardsUi=null, checkoutProof=null;
const incomingReferral=new URLSearchParams(location.search).get('ref');
if(incomingReferral&&/^TS[1-9][0-9]*-[A-F0-9]{8}$/i.test(incomingReferral)){
  localStorage.setItem('tampa_referral_code',incomingReferral.toUpperCase());
}
const referralCode=()=>localStorage.getItem('tampa_referral_code')||'';
const app = document.querySelector('#app');
const modal = document.querySelector('#modal');
const $ = (q, root=document) => root.querySelector(q);
const all = (q, root=document) => [...root.querySelectorAll(q)];
const esc = (v='') => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = (c=0) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(c)/100);
const num = v => new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(Number(v));
const date = value => value ? new Date(value).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}) : 'Not set';
const initials = name => (name||'?').split(' ').filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const owner = () => state.user?.role === 'admin';
const titleCase = text => String(text).replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());
const paths = {
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 tasks:'m3 6 2 2 4-4 M12 6h9 M3 13l2 2 4-4 M12 13h9 M3 20l2 2 4-4 M12 20h9',
 box:'m3 7 9-4 9 4-9 4z M3 7v10l9 4 9-4V7 M12 11v10',
 flow:'M5 3h5v5H5z M14 16h5v5h-5z M7 8v10h7 M10 5h7v11',
 settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2',
 users:'M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M2 21v-3c0-5 14-5 14 0v3 M17 4c5 0 5 7 0 7 M20 15c2 0 2 3 2 6',
 arrow:'M5 12h14 m-6-6 6 6-6 6', plus:'M12 4v16 M4 12h16', check:'m5 12 4 4L20 5',
 clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7v6l4 2',lock:'M6 10V7a6 6 0 0 1 12 0v3 M4 10h16v12H4z M12 15v3',
 search:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14 m5 12 6 6', file:'M5 2h9l5 5v15H5z M14 2v6h5 M8 13h8 M8 17h6',
 refresh:'M20 7V2l-3 3a9 9 0 1 0 3 11 M20 7h-5', link:'M10 13a4 4 0 0 1 0-6l4-4a4 4 0 0 1 6 6l-3 3 M14 11a4 4 0 0 1 0 6l-4 4a4 4 0 0 1-6-6l3-3',
 edit:'m4 16 12-12 4 4-12 12-5 1z M14 6l4 4', logout:'M9 3H3v18h6 M9 12h12 m-5-5 5 5-5 5',
  print:'M6 8V2h12v6 M6 17H3V8h18v9h-3 M6 13h12v9H6z', image:'M3 3h18v18H3z M3 17l5-6 5 5 4-4 4 5 M7 7h1',
  chart:'M4 20V10h4v10 M10 20V4h4v16 M16 20v-7h4v7 M3 20h18',
 credit:'M3 5h18v14H3z M3 10h18 M6 15h5', chevron:'m9 5 7 7-7 7', mail:'M3 5h18v14H3z M3 5l9 8 9-8',
 sticker:'M7 3h7l7 7-11 11-7-7V7z M8 8h.01', label:'M4 5h16v14H4z M7 9h10 M7 13h7', magnet:'M5 4v9a7 7 0 0 0 14 0V4h-4v9a3 3 0 0 1-6 0V4z', banner:'M4 4h16v12H4z M7 20v-4 M17 20v-4 M7 8h10', sign:'M5 4h14v11H5z M12 15v6 M8 21h8', yard:'M5 4h14v10H5z M9 14v7 M15 14v7', window:'M4 3h16v18H4z M12 3v18 M4 12h16', acrylic:'M6 3h12l3 3v15H6L3 18V6z M8 8h8 M8 12h8', vehicle:'M3 14l2-5h14l2 5v5h-2a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H3z M7 14h10 M7 10l2-4h6l2 4',
};
const icon = (name,cls='') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.box}"/></svg>`;
const publicProductName = p => { const n=String(p?.name||''),key=n.trim().toLowerCase(); if(key==='partial vehicle wraps')return 'Vehicle Wraps'; if(key==='trailer / food truck wraps')return 'Trailer / Food Truck Wraps'; if(key==='fleet window tinting')return 'Vehicle Window Tinting'; if(key==='storefront window tinting')return 'Storefront Window Tinting'; if(key==='acrylic signs')return 'Acrylic Signs'; if(key==='illuminated sign faces'||key==='acrylic sign face replacement')return 'Illuminated Sign Faces'; if(/roll-up|retractable/i.test(n))return 'Roll-up banners'; if(/label/i.test(n))return 'Labels'; if(/magnet/i.test(n))return 'Magnets'; if(/banner/i.test(n))return 'Banners'; if(/yard sign/i.test(n))return 'Yard signs'; if(/ACM/i.test(n))return 'ACM signs'; if(/perforated|window/i.test(n))return 'Window graphics'; if(/wrap/i.test(n))return 'Vehicle Wraps'; return n.replace(/\s*-\s*single sided/ig,'').replace(/^Roll\s*\/\s*sheet\s+/i,''); };
const productSlug = p => {let name=String(p?.name||'').trim().toLowerCase();if(name==='partial vehicle wraps')name='vehicle wraps';return name.replaceAll('&',' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');};
const productPath = p => '/products/'+productSlug(p);
function setPublicSeo(product=null){
  const shopName=state.catalog?.shop?.shop_name||'Tampa Signs and Stickers';
  const name=product?publicProductName(product):'',description=product?.config?.description||state.catalog?.shop?.storefront_description||('Order custom signs, stickers, vehicle wraps, window graphics, banners and apparel from '+shopName+'.'),url=location.origin+(product?productPath(product):location.pathname==='/products'?'/products':'/');
  document.title=product?name+' | '+shopName:location.pathname==='/products'?'Custom Signs, Wraps, Decals and Apparel | '+shopName:shopName+' | '+(state.catalog?.shop?.storefront_heading||'Custom Signs, Wraps and Printing');
  let meta=document.querySelector('meta[name="description"]');if(!meta){meta=document.createElement('meta');meta.name='description';document.head.appendChild(meta);}meta.content=description;
  let canonical=document.querySelector('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical);}canonical.href=url;
  for(const [property,value] of [['og:title',document.title],['og:description',description],['og:url',url]]){let node=document.querySelector(`meta[property="${property}"]`);if(!node){node=document.createElement('meta');node.setAttribute('property',property);document.head.appendChild(node);}node.content=value;}
}
const storefrontProductsFor = (products,category) => { const inCategory=products.filter(p=>(p.config.storefront_categories||[]).includes(category)),hasCoverageWrap=inCategory.some(p=>String(p.name||'').trim().toLowerCase()==='partial vehicle wraps'); return inCategory.filter(p=>!(hasCoverageWrap&&String(p.name||'').trim().toLowerCase()==='vehicle wraps')); };
const storefrontProductGroup = (product,category) => {
  const name=String(product?.name||'').toLowerCase();
  if(category==='Storefront'){
    if(name==='window graphics')return 'Window Graphics';
    if(name==='storefront window tinting')return 'Window Tinting';
    if(['banners','roll-up banners','a-frame inserts','foam boards'].includes(name))return 'Displays';
    return 'Storefront Signs';
  }
  if(category==='Vehicles'){
    if(name.includes('wrap'))return 'Wraps & Graphics';
    if(name==='fleet window tinting')return 'Vehicle Tinting';
    return 'Decals & Identification';
  }
  if(category==='Fleet Services'){
    if(name.includes('wrap'))return 'Fleet Wraps';
    if(name==='fleet window tinting')return 'Vehicle Tinting';
    return 'Fleet Identification';
  }
  if(category==='Construction & Site Signs')return name==='banners'?'Site Banners':'Rigid & Site Signs';
  if(category==='Events')return name==='custom t-shirts'?'Event Apparel':'Displays';
  return '';
};
const storefrontProductRail = (products,category,selectedId) => {
  if(!['Storefront','Vehicles','Fleet Services','Construction & Site Signs','Events'].includes(category))return products.map(p=>`<a href="${productPath(p)}" class="product-option ${p.id===selectedId?'active':''}" data-action="choose-product" data-id="${p.id}">${productIcon(p)}<span>${esc(publicProductName(p))}</span></a>`).join('');
  const groups=[];
  for(const product of products){const label=storefrontProductGroup(product,category);let group=groups.find(g=>g.label===label);if(!group){group={label,products:[]};groups.push(group);}group.products.push(product);}
  return groups.map(group=>`<div class="product-group-label">${esc(group.label)}</div>${group.products.map(p=>`<a href="${productPath(p)}" class="product-option ${p.id===selectedId?'active':''}" data-action="choose-product" data-id="${p.id}">${productIcon(p)}<span>${esc(publicProductName(p))}</span></a>`).join('')}`).join('');
};
const productIconName = p => { const n=(String(p?.name||'')+' '+String(p?.category||'')).toLowerCase(); if(n.includes('dtf')||n.includes('embroider')||n.includes('polo')||n.includes('hat'))return 'box'; if(n.includes('label'))return 'label'; if(n.includes('magnet'))return 'magnet'; if(n.includes('banner'))return 'banner'; if(n.includes('yard'))return 'yard'; if(n.includes('perforated')||n.includes('window'))return 'window'; if(n.includes('acrylic'))return 'acrylic'; if(n.includes('vehicle')||n.includes('wrap'))return 'vehicle'; if(n.includes('acm')||n.includes('sign'))return 'sign'; return 'sticker'; };
const productIcon = p => `<span class="product-symbol">${icon(productIconName(p),'product-icon')}</span>`;
const productImageKind = p => { const n=(String(p?.name||'')+' '+String(p?.category||'')).toLowerCase(); if(p?.config?.is_wrap||n.includes('wrap'))return 'wrap'; if(n.includes('sublimation')||n.includes('apparel')||n.includes('embroider')||n.includes('hat')||n.includes('polo')||n.includes('t-shirt')||n.includes('shirt')||n.includes('dtf'))return 'apparel'; if(n.includes('banner')||n.includes('roll-up'))return 'banner'; if(n.includes('window')||n.includes('tint')||n.includes('perforated'))return 'window'; if(n.includes('acrylic'))return 'acrylic'; if(n.includes('acm')||n.includes('yard sign')||n.includes('sign')||n.includes('foam board')||n.includes('a-frame'))return 'sign'; if(n.includes('magnet'))return 'magnet'; if(n.includes('label'))return 'label'; if(n.includes('business card')||n.includes('flyer'))return 'print'; return 'sticker'; };
const specialtyProductIllustration = p => {
  const name=String(p?.name||'').toLowerCase();
  let drawing='';
  if(name.includes('table cover')||name.includes('table runner'))drawing='<path d="M45 90 L240 90 L270 125 L20 125 Z" fill="#ddd"/><path d="M20 125 L270 125 L260 215 L30 215 Z" fill="currentColor"/><path d="M75 125 L215 125 L210 200 L80 200 Z" fill="#181818"/><path d="M135 150 L145 132 L152 151 L173 153 L157 166 L161 188 L144 176 L126 188 L130 166 L115 153 Z" fill="#fff"/>';
  else if(name.includes('backdrop')||name.includes('tent'))drawing='<path d="M30 230 L30 45 L270 45 L270 230 M15 230 L45 230 M255 230 L285 230" stroke="#222" stroke-width="8" fill="none"/><path d="M37 55 L263 55 L263 215 L37 215 Z" fill="currentColor"/><path d="M75 90 L225 90 M75 135 L225 135 M75 180 L225 180" stroke="#fff" stroke-width="15" stroke-dasharray="15 25"/>';
  else if(name.includes('feather flag'))drawing='<path d="M145 230 L145 40 Q225 30 225 90 L225 175 Q200 185 145 180" fill="currentColor" stroke="#222" stroke-width="5"/><path d="M115 235 L175 235" stroke="#222" stroke-width="8"/>';
  else if(p.category==='Promotional Products')drawing=name.includes('pen')?'<path d="M55 190 L215 55" stroke="#222" stroke-width="22" stroke-linecap="round"/><path d="M70 178 L195 74" stroke="currentColor" stroke-width="14"/><path d="M205 48 L235 72 L203 100" fill="none" stroke="#aaa" stroke-width="7"/>':'<rect x="38" y="85" width="224" height="108" rx="14" fill="#222"/><circle cx="60" cy="110" r="6" fill="#eee"/><path d="M92 118 L235 118 M92 155 L205 155" stroke="currentColor" stroke-width="9"/>';
  return drawing?`<div class="specialty-product-example" style="padding:24px;background:#f4f3ef;color:var(--accent);text-align:center;border-radius:12px" role="img" aria-label="Illustration of ${esc(publicProductName(p))}"><svg viewBox="0 0 300 260" style="display:block;max-height:230px;width:100%" aria-hidden="true">${drawing}</svg><span style="font-size:10px;color:#444">PRODUCT ILLUSTRATION</span></div>`:'';
};
const productImage = (p,size='detail') => { const media=companyProductImage(state.catalog?.company_media,p);if(media)return `<div class="company-product-image company-product-image-${esc(size)}"><img src="${esc(media.image)}" alt="${esc(String(media.alt||'').trim()||('Custom '+publicProductName(p)+' example from '+shopName()))}" loading="lazy" decoding="async"><span class="example-caption">PRODUCT MOCKUP</span></div>`;if(state.catalog?.company_media?.products)return '';const illustration=specialtyProductIllustration(p);if(illustration)return illustration;const kind=productImageKind(p); return kind?`<div class="product-example product-example-${esc(kind)} product-example-${esc(size)} product-photo-${esc(productSlug(p))}" role="img" aria-label="Photographic example of ${esc(publicProductName(p))}"><span class="product-example-photo"></span><span class="example-caption">${productSlug(p)==='acrylic-signs'?'REAL WORK · ACRYLIC SIGN':'PRODUCT EXAMPLE'}</span></div>`:''; };
const realWorkProjects = [
  {slug:'trailer-food-truck-wraps',title:'Food-trailer wrap',summary:'Full-color printed and laminated trailer graphics.',image:'/static/projects/real-work/food-trailer-wrap.webp',alt:'Finished black food trailer wrap with orange wing graphics'},
  {slug:'vehicle-wraps',title:'Service-van graphics',summary:'Branded fleet visibility across the van body.',image:'/static/projects/real-work/service-van-wrap.webp',alt:'White service van with full business graphics'},
  {slug:'window-graphics',title:'Storefront window graphics',summary:'Cut vinyl lettering and promotional window graphics.',image:'/static/projects/real-work/storefront-window-graphics.webp',alt:'Retail storefront with red and white window graphics'},
  {slug:'aluminum-composite-signs',title:'Rigid directional sign',summary:'High-contrast sign built for quick readability.',image:'/static/projects/real-work/directional-sign.webp',alt:'Black and white directional business sign'},
  {slug:'decals',title:'Vehicle window lettering',summary:'Clean rear-window branding and contact details.',image:'/static/projects/real-work/vehicle-window-lettering.webp',alt:'Rear truck window with white business lettering'},
  {slug:'illuminated-sign-faces',title:'Illuminated sign face',summary:'Replacement sign face built for a lighted cabinet and street visibility.',image:'/static/projects/real-work/roadside-sign.webp',alt:'Installed roadside illuminated business sign beside a Tampa street'}
];
const realWorkCard = (work,featured=false) => `<a class="real-work-card ${featured?'featured':''}" href="/products/${esc(work.slug)}"><img src="${esc(work.image)}" alt="${esc(work.alt)}" loading="lazy" decoding="async"><span class="real-work-shade"></span><span class="real-work-caption"><strong>${esc(work.title)}</strong><small>${esc(work.summary)}</small><span class="real-work-build">Build something like this →</span></span></a>`;
const currentRealWork = () => companyProjects(state.catalog?.company_media,state.catalog?.shop?.brand_custom,realWorkProjects);
const realWorkGallery = () => {
  const projects=currentRealWork(),custom=state.catalog?.shop?.brand_custom,instagram=state.catalog?.company_media?.instagram;
  if(!projects.length)return instagram?`<section class="real-work-section"><div class="real-work-heading"><div><div class="eyebrow">FROM THE MIRAKOL STUDIO</div><h2>See our latest work</h2></div><p>Explore recent apparel, signs and promotional projects on Instagram.</p></div><a class="btn primary" href="${esc(instagram)}" target="_blank" rel="noopener noreferrer">Visit Mirakol on Instagram ${icon('arrow')}</a></section>`:'';
  return `<section class="real-work-section" aria-labelledby="real-work-heading"><div class="real-work-heading"><div><div class="eyebrow">${custom?'FROM OUR STUDIO':'MADE IN TAMPA'}</div><h2 id="real-work-heading">Real work from our shop</h2></div><p>${custom?'Finished projects from '+esc(state.catalog.shop.shop_name)+'. Choose a project to start from a similar product.':'Finished signs, wraps and graphics produced for local businesses. Choose a project to start from a similar product.'}</p></div><div class="real-work-grid">${projects.map((work,index)=>realWorkCard(work,index<2)).join('')}</div></section>`;
};
const realWorkForProduct = p => currentRealWork().find(work=>work.slug===productSlug(p));
const realWorkProductSection = p => {const work=realWorkForProduct(p);return work?`<section class="real-work-detail"><img src="${esc(work.image)}" alt="${esc(work.alt)}" loading="lazy" decoding="async"><div><div class="eyebrow">REAL PROJECT</div><h2>${esc(work.title)}</h2><p>${esc(work.summary)} This finished project is shown as a shop-work example; your artwork, dimensions and installation needs will be reviewed separately.</p><a class="btn primary mt" href="/products/${esc(work.slug)}">Build something like this</a></div></section>`:'';};
const badge = (text_,type='') => `<span class="badge ${type}">${esc(text_)}</span>`;
const shopName = () => state.catalog?.shop?.shop_name||document.querySelector('meta[name="shop-name"]')?.content||'Tampa Signs and Stickers';
const shopLogo = () => state.catalog?.shop?.brand_logo?'/brand/images/'+state.catalog.shop.brand_logo:document.querySelector('meta[name="shop-logo"]')?.content||'/static/brand/tampa-white.png';
const brand = () => `<a class="brand" href="/" aria-label="${esc(shopName())} home"><img class="brand-logo" src="${esc(shopLogo())}" alt="${esc(shopName())}"></a>`;
const customerStages = {received:'Order received',production:'In production',finished:'Finished'};
const input = (name,label,value='',type='text',attrs='') => `<label class="field"><span>${esc(label)}</span><input name="${esc(name)}" type="${type}" value="${esc(value)}" ${attrs}></label>`;
const select = (name,label,options,value) => `<label class="field"><span>${esc(label)}</span><select name="${name}">${options.map(o=>`<option value="${esc(o[0])}" ${String(o[0])===String(value)?'selected':''}>${esc(o[1])}</option>`).join('')}</select></label>`;
const checkbox = (name,label,checked=false,attrs='') => `<label class="check"><input name="${name}" type="checkbox" ${checked?'checked':''} ${attrs}><span>${esc(label)}</span></label>`;
const formFooter = (label='Save changes') => `<div class="form-error"></div><div class="modal-footer"><button type="button" class="btn light" data-action="close">Cancel</button><button type="submit" class="btn primary">${esc(label)} ${icon('arrow','icon-sm')}</button></div>`;
const stageLabels = {quote:'Quote & intake',prepress:'Design & approval',ready:'Ready to produce',production:'In production',complete:'Complete',archived:'Archived'};

async function api(path,method='GET',body){
  const headers = {'Accept':'application/json'};
  if(method !== 'GET') headers['X-CSRF-Token'] = state.csrf;
  if(body && !(body instanceof FormData)) headers['Content-Type']='application/json';
  const response = await fetch(path,{method,headers,credentials:'same-origin',body:body instanceof FormData?body:body?JSON.stringify(body):undefined});
  let data;
  try{ data=await response.json(); }catch{ throw new Error('The server did not return a valid response.'); }
  if(!response.ok) throw new Error(typeof data.detail==='string'?data.detail:`Request failed (${response.status}). Check the form values.`);
  return data;
}
function toast(message,error=false){const box=$('#toast');box.textContent=message;box.className='visible'+(error?' error':'');clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>box.className='',4500);}
function showModal(title,body,wide=false){modal.classList.toggle('wide',wide);$('#modal-content').innerHTML=`<div class="modal-head"><h2>${esc(title)}</h2><button class="close-btn" data-action="close" aria-label="Close dialog">&times;</button></div><div class="modal-body">${body}</div>`;if(!modal.open)modal.showModal();}
function closeModal(){modal.close();}
function publicHeader(){const count=shop?.count?.()||0;return `<div class="public-masthead"><header class="public-header">${brand()}<nav class="nav-links" aria-label="Customer navigation"><a href="/">Shop</a><a href="/products">All products</a><a href="/industries">Industries</a><a href="/contact">Contact</a><a href="/project">Project <span class="nav-count" data-project-count>${count}</span></a>${state.customer?'<a href="/account">My account</a><button class="nav-button" data-action="customer-logout">Sign out</button>':'<a href="/account">Customer sign in</a>'}<a href="/terms">Terms</a></nav></header></div>`;}
function loading(){app.innerHTML=`<div class="initial-loading"><img src="${esc(shopLogo())}" class="loading-logo" alt="${esc(shopName())}"><p class="muted">Loading...</p></div>`;}
async function contactView(){
  if(!state.catalog)state.catalog=await api('/api/catalog');
  const identity=state.catalog.shop,custom=!!identity.brand_custom,shopName=identity.shop_name;
  const phone=identity.contact_phone||(custom?'':'(813) 749-4500'),email=identity.contact_email||(custom?'':'info@tampasigns.net'),tel=String(phone).replace(/[^0-9+]/g,'');
  const address=identity.business_address||(custom?'':'9236 Lazy Ln, Tampa, FL 33614'),maps=encodeURIComponent(address);
  document.title='Contact '+shopName+' | Order Support';
  const description='Contact '+shopName+' for order help, custom signs, wraps, stickers, apparel, pickup and project questions.';
  let meta=document.querySelector('meta[name="description"]');if(!meta){meta=document.createElement('meta');meta.name='description';document.head.appendChild(meta);}meta.content=description;
  let canonical=document.querySelector('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical);}canonical.href=location.origin+'/contact';
  app.innerHTML=publicHeader()+`<main class="public-page contact-order-page">
    <section class="contact-order-hero">
      <div class="contact-order-copy"><div class="eyebrow">CONTACT ${esc(shopName.toUpperCase())}</div><h1>Need help with an order or custom project?</h1><p>Call, email, or visit the shop. We can help with product selection, artwork questions, measurements, installation, pickup, or a project that does not fit the standard online options.</p><div class="contact-order-actions"><a class="btn primary" href="tel:${esc(tel)}">Call ${esc(phone)}</a><a class="btn light" href="mailto:${esc(email)}">Email the shop</a><a class="btn light" href="/products">Browse products</a></div></div>
      <aside class="panel contact-order-card"><div class="contact-order-item"><span>Phone</span><a href="tel:${esc(tel)}">${esc(phone)}</a></div><div class="contact-order-item"><span>Email</span><a href="mailto:${esc(email)}">${esc(email)}</a></div><div class="contact-order-item"><span>Address & hours</span><strong>${esc(address||'Contact the shop for location details')}<br>${esc(identity.business_hours||'')}</strong></div></aside>
    </section>
    <section class="contact-order-grid"><div class="contact-map-card panel"><iframe class="contact-order-map" title="Map to ${esc(shopName)}" src="https://www.google.com/maps?q=${maps}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe><div class="row between wrap mt"><strong>${esc(address)}</strong><a class="btn primary small" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/dir/?api=1&destination=${maps}">Get directions</a></div></div>
    <div class="panel contact-order-help"><div class="eyebrow">ORDER SUPPORT</div><h2>Already started a project?</h2><p class="muted">Use your Project page or private Project Center link for artwork, proofs, payments and status. Contact the shop when you need a person to review measurements, installation details or a special request.</p><div class="stack-sm mt"><a class="btn light wide" href="/project">Open Project</a><a class="btn light wide" href="/account">Customer sign in</a></div></div></section>
  </main>`;
}
async function statusView(){
  const token=new URLSearchParams(location.hash.replace(/^#/,'')).get('token')||'';
  if(!token){app.innerHTML=publicHeader()+'<main class="public-page"><section class="panel"><h1>Order status</h1><p class="muted mt">This status link is missing its access token.</p></section></main>';return;}
  try{
    const data=await api('/api/status?token='+encodeURIComponent(token));
    app.innerHTML=publicHeader()+`<main class="public-page"><section class="status-public-card panel"><div class="eyebrow">LIMITED STATUS VIEW</div><h1>${esc(data.number)}</h1><div class="status-public-stage">${esc(data.label)}</div><p class="muted mt">This QR page intentionally does not show customer details, pricing, artwork, proofs, or payment information.</p></section></main>`;
  }catch(error){
    app.innerHTML=publicHeader()+`<main class="public-page"><section class="panel"><h1>Status link unavailable</h1><p class="muted mt">${esc(error.message)}</p></section></main>`;
  }
}
async function loadProductReviews(productId){
  const target=$('#product-reviews');if(!target)return;
  try{
    const data=await api('/api/reviews/'+productId);
    if(!data.count){target.remove();return;}
    target.innerHTML=`<div class="real-work-heading"><div><div class="eyebrow">VERIFIED PROJECT REVIEWS</div><h2>${esc(String(data.average))} / 5 from ${data.count} completed project${data.count===1?'':'s'}</h2></div></div><div class="review-grid">${data.reviews.map(review=>`<article class="panel review-card"><strong aria-label="${review.rating} out of 5 stars">${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}</strong><p>${esc(review.comment||'')}</p><small>${esc(review.display_name)} · Verified project</small></article>`).join('')}</div>`;
  }catch{target.remove();}
}
async function route(){
  const path=location.pathname;
  if(path==='/staff'){
    if(!state.user)return loginView();
    const hash=location.hash.slice(1)||'dashboard';
    if(hash.startsWith('job/')){state.jobTab=state.job?.id===Number(hash.split('/')[1])?state.jobTab:'overview';return loadJob(Number(hash.split('/')[1]));}
    if(hash==='products')return loadProducts();
    if(hash==='workflows')return loadWorkflows();
    if(hash==='team')return loadTeam();
    if(hash==='settings')return loadSettings();
    if(hash==='billing'){location.href='/staff/billing';return;}
    if(hash==='company')return renderCompany({api,esc,staffShell,toast});
    if(hash==='reports')return loadReports();
    if(hash==='crm')return crmDashboard.render();
    if(hash==='email-inquiries')return emailIntake.render();
    if(hash.startsWith('email-inquiry/')){await emailIntake.render();return emailIntake.open(Number(hash.split('/')[1]));}
    if(hash==='surveys'||hash.startsWith('surveys?'))return surveysDashboard.render(hash);
    if(hash.startsWith('survey/'))return surveysDashboard.detail(Number(hash.split('/')[1]));
    if(hash==='rewards')return rewardsUi.render();
    if(hash==='conversions')return marketingDashboard.render();
    if(hash==='tasks')return loadQueue();
    if(hash==='new')return newJobView();
    if(hash==='audit')return loadAudit();
    return loadDashboard();
  }
  if(path==='/portal')return loadPortal();
  if(path==='/status')return statusView();
  if(path==='/contact'||path==='/contact.html')return contactView();
  if(path.startsWith('/products/')){const requested=decodeURIComponent(path.slice('/products/'.length)),aliases={'acrylic-sign-face-replacement':'illuminated-sign-faces','acm-signs':'aluminum-composite-signs'},slug=aliases[requested]||requested;const product=state.catalog?.products?.find(p=>productSlug(p)===slug);if(product){if(requested!==slug)history.replaceState(null,'',productPath(product));state.selectedProduct=product.id;state.selectedCategory=product.config.storefront_categories?.[0]||state.selectedCategory;sessionStorage.setItem('storefront_category',state.selectedCategory);await calculatorView();return shop?.resumeCanva?.();}}
  if(shop?.handles(path)){await shop.route(path);return shop.resumeCanva?.();}
  await calculatorView();return shop?.resumeCanva?.();
}
function loginView(){
  app.innerHTML=`<div class="login-wrap"><section class="login-art">${brand()}<div><div class="eyebrow" style="color:#99b6c2">ONE CONNECTED WORKSPACE</div><h1 class="mt">From first quote<br>to final install.</h1><p>Keep the estimate, proof, payment and every production task moving together.</p></div><small class="muted">Signs / Stickers / Wraps</small></section><section class="login-content"><div class="login-box"><div class="eyebrow mb">STAFF WORKSPACE</div><h1>Welcome back.</h1><p class="muted">Sign in to keep the shop moving.</p><form data-form="login" class="stack">${input('email','Email','','email','required autocomplete="username"')}${input('password','Password','','password','required autocomplete="current-password"')}<div class="form-error"></div><button class="btn primary wide">Sign in ${icon('arrow')}</button></form><p class="muted tiny mt">New local installation? Your generated owner credentials appear in the server terminal on first startup.</p><a href="/" class="link tiny" style="display:block;margin-top:24px">Back to customer pricing</a></div></section></div>`;
}
function staffShell(content,active='dashboard',heading='Shop workspace'){
  const items=[['dashboard','grid','Job board'],['tasks','tasks','My task queue'],...(state.catalog?.entitlements?.mobile_app===false?[]:[['surveys','image','Site Surveys']]),...(owner()?[['crm','users','CRM'],['rewards','users','Client rewards'],['reports','chart','Revenue & reports'],['conversions','chart','Traffic & conversions'],['products','box','Products & rates'],['workflows','flow','Workflows'],['team','users','Team'],['company','settings','Company settings'],['billing','credit','Subscription & billing'],['settings','settings','Shop settings'],['audit','clock','Activity log']]:[])];
  app.innerHTML=`<div class="workspace"><aside class="sidebar">${brand()}<div class="eyebrow">WORKSPACE</div>${items.map(([id,ic,label])=>`<a class="side-link ${active===id?'active':''}" href="/staff#${id}" title="${label}">${icon(ic)}<span>${label}</span></a>`).join('')}${state.catalog?.entitlements?.mobile_app===false?`<a class="side-link" href="/staff/billing">${icon('lock')}<span>Staff app · Studio</span></a>`:`<a class="side-link" href="/staff/app" title="Employee phone app">${icon('tasks')}<span>Employee phone app</span></a>`}${state.user.platform_owner?'<a class="side-link" href="/platform">Platform Control</a>':''}<div class="eyebrow" style="margin-top:28px">CUSTOMER EXPERIENCE</div><a class="side-link" href="/" target="_blank" rel="noopener" title="Customer calculator">${icon('arrow')}<span>Price calculator</span></a><div class="sidebar-footer"><div class="row"><div class="avatar">${esc(initials(state.user.name))}</div><div class="profile-text grow"><strong style="color:white;font-size:11px">${esc(state.user.name)}</strong><div class="tiny">${owner()?'Owner / Admin':'Employee'}</div></div></div><div class="row mt-sm wrap">${state.user.support_company?'':`<button class="side-link" data-action="password" title="Change password">${icon('lock')}<span>Change password</span></button>`}<button class="side-link" data-action="logout" title="Sign out">${icon('logout')}<span>Sign out</span></button></div></div></aside><div class="work-main"><header class="topbar"><div class="topbar-label">Your shop <span style="margin:0 8px;color:#c2cdd2">/</span><strong style="color:var(--ink)">${esc(heading)}</strong></div><div class="row">${badge('SHOP WORKSPACE','blue')}<button class="btn light small" data-action="refresh">${icon('refresh','icon-sm')} Refresh</button></div></header><main class="work-content">${state.user.support_company?`<div class="notice info row between wrap" role="status"><span><strong>Managing ${esc(state.catalog?.shop?.shop_name||state.user.support_company)}</strong> · Platform support access</span><button class="btn light small" data-action="return-platform">Return to Platform Control</button></div>`:''}${content}</main></div></div>`;
}
function pricingNotice(){return `<div class="notice">Example rates are loaded for testing. Replace material costs, labor allowances and selling prices before using this with real customers. Existing job prices are saved as snapshots.</div>`;}

/* Customer-facing estimator */
function quantityChoices(cfg){
  const min=1,max=Math.max(min,Number(cfg.max_quantity)||min);
  let base=cfg.quantity_presets?.length?[1,...cfg.quantity_presets]:[1,2,5,10,25,50,100];
  return [...new Set(base.map(Number).filter(q=>q>=min&&q<=max))].sort((a,b)=>a-b);
}
const storefrontCategories=['Storefront','Vehicles','Fleet Services','Construction & Site Signs','Events','Stickers','Signs','Apparel','Promotional Products'];
function storefrontProductRank(product,category){
  const name=String(product?.name||'').toLowerCase();
  const orders={
    'Vehicles':['partial vehicle wraps','trailer / food truck wraps','decals','usdot decals','magnets','fleet window tinting'],
    'Fleet Services':['partial vehicle wraps','trailer / food truck wraps','decals','usdot decals','magnets','fleet window tinting'],
    'Storefront':['window graphics','storefront window tinting','acrylic signs','illuminated sign faces','aluminum composite signs','banners','roll-up banners','a-frame inserts','foam boards'],
    'Construction & Site Signs':['aluminum composite signs','high-density board signs','yard signs','banners'],
    'Events':['banners','roll-up banners','a-frame inserts','foam boards','custom t-shirts']
  };
  const index=(orders[category]||[]).indexOf(name);return index<0?100:index;
}
function sizeSelector(cfg){
  const fieldMax=cfg.usdot_customizer?(cfg.max_long_axis||48):10000,fieldLabel=cfg.usdot_customizer?'Custom width (in)':'Width',heightLabel=cfg.usdot_customizer?'Custom height (in)':'Height';
  const fields='<div class="fields">'+input('width',fieldLabel,cfg.default_width,'number','min="'+(cfg.min_width||0.1)+'" max="'+fieldMax+'" step="0.01" required')+input('height',heightLabel,cfg.default_height,'number','min="'+(cfg.min_height||0.1)+'" max="'+fieldMax+'" step="0.01" required')+'</div>';
  if(!cfg.size_options?.length)return fields;
  const customLabel=cfg.usdot_customizer?'Custom measurements (up to '+cfg.max_short_axis+' × '+cfg.max_long_axis+' in)':'Custom size';
  const options=cfg.size_options.map(o=>[o.width+'|'+o.height,o.label]).concat([['custom',customLabel]]);
  const preset=cfg.default_width+'|'+cfg.default_height;
  const limit=Number(cfg.max_short_axis)<10000?'<p class="field-hint mt-sm">Custom sizes: maximum '+esc(cfg.max_short_axis)+'" on the short axis and '+esc(cfg.max_long_axis)+'" on the long axis, in either orientation.</p>':'';
  return select('size_preset','Standard size',options,preset)+fields+limit;
}
function placementSelector(cfg){
  if(!cfg.placement_options?.length)return sizeSelector(cfg);
  const options=cfg.placement_options.map(o=>[o.id,o.label]).concat([['custom','Custom size / placement']]);
  const first=cfg.placement_options[0];
  const fields='<div class="fields">'+input('width','Width',first.width,'number','min="'+(cfg.min_width||0.1)+'" max="10000" step="0.01" required')+input('height','Height',first.height,'number','min="'+(cfg.min_height||0.1)+'" max="10000" step="0.01" required')+'</div>';
  const limit=Number(cfg.max_short_axis)<10000?'<p class="field-hint mt-sm">Custom artwork: maximum '+esc(cfg.max_short_axis)+'" on the short axis and '+esc(cfg.max_long_axis)+'" on the long axis, in either orientation.</p>':'';
  return select('placement','Placement / print size',options,first.id)+fields+limit;
}
const usdotFonts=[
  {id:'montserrat',name:'Montserrat',category:'Professional',family:'Montserrat, Arial, sans-serif',weight:700},
  {id:'league_spartan',name:'League Spartan',category:'Professional',family:'"League Spartan", Arial, sans-serif',weight:700},
  {id:'archivo_black',name:'Archivo Black',category:'Professional',family:'"Archivo Black", Arial, sans-serif',weight:400},
  {id:'roboto_condensed',name:'Roboto Condensed',category:'Professional',family:'"Roboto Condensed", Arial, sans-serif',weight:700},
  {id:'oswald',name:'Oswald',category:'Professional',family:'Oswald, Arial, sans-serif',weight:700},
  {id:'barlow_condensed',name:'Barlow Condensed',category:'Professional',family:'"Barlow Condensed", Arial, sans-serif',weight:700},
  {id:'anton',name:'Anton',category:'Bold / Display',family:'Anton, Impact, sans-serif',weight:400},
  {id:'bebas_neue',name:'Bebas Neue',category:'Bold / Display',family:'"Bebas Neue", Impact, sans-serif',weight:400},
  {id:'alfa_slab',name:'Alfa Slab One',category:'Bold / Display',family:'"Alfa Slab One", Rockwell, serif',weight:400},
  {id:'black_ops',name:'Black Ops One',category:'Bold / Display',family:'"Black Ops One", Impact, sans-serif',weight:400},
  {id:'bungee',name:'Bungee',category:'Bold / Display',family:'Bungee, Impact, sans-serif',weight:400},
  {id:'orbitron',name:'Orbitron',category:'Bold / Display',family:'Orbitron, Arial, sans-serif',weight:700},
  {id:'righteous',name:'Righteous',category:'Bold / Display',family:'Righteous, Arial, sans-serif',weight:400},
  {id:'graduate',name:'Graduate',category:'Bold / Display',family:'Graduate, Rockwell, serif',weight:400},
  {id:'luckiest_guy',name:'Luckiest Guy',category:'Fun',family:'"Luckiest Guy", Impact, sans-serif',weight:400},
  {id:'fredoka',name:'Fredoka',category:'Fun',family:'Fredoka, Arial, sans-serif',weight:700},
  {id:'lobster',name:'Lobster',category:'Fun',family:'Lobster, cursive',weight:400},
  {id:'pacifico',name:'Pacifico',category:'Fun',family:'Pacifico, cursive',weight:400},
  {id:'permanent_marker',name:'Permanent Marker',category:'Fun',family:'"Permanent Marker", cursive',weight:400},
  {id:'playfair',name:'Playfair Display',category:'Classic',family:'"Playfair Display", Georgia, serif',weight:700},
  {id:'merriweather',name:'Merriweather',category:'Classic',family:'Merriweather, Georgia, serif',weight:700},
  {id:'roboto_slab',name:'Roboto Slab',category:'Classic',family:'"Roboto Slab", Rockwell, serif',weight:700},
  {id:'cinzel',name:'Cinzel',category:'Classic',family:'Cinzel, Georgia, serif',weight:700},
  {id:'rye',name:'Rye',category:'Classic',family:'Rye, Georgia, serif',weight:400},
  {id:'courier_prime',name:'Courier Prime',category:'Classic',family:'"Courier Prime", "Courier New", monospace',weight:700},
  {id:'bold',name:'Arial Bold',category:'System / Legacy',family:'Arial, Helvetica, sans-serif',weight:700},
  {id:'condensed',name:'Arial Narrow',category:'System / Legacy',family:'"Arial Narrow", Arial, sans-serif',weight:700},
  {id:'industrial',name:'Impact',category:'System / Legacy',family:'Impact, "Arial Black", sans-serif',weight:400},
  {id:'serif',name:'Georgia',category:'System / Legacy',family:'Georgia, "Times New Roman", serif',weight:700},
  {id:'rounded',name:'Trebuchet',category:'System / Legacy',family:'"Trebuchet MS", Arial, sans-serif',weight:700},
  {id:'highway',name:'Arial Black',category:'System / Legacy',family:'"Arial Black", Arial, sans-serif',weight:400},
  {id:'stencil',name:'Stencil / Impact',category:'System / Legacy',family:'Impact, "Arial Black", sans-serif',weight:400},
  {id:'monospace',name:'Courier New',category:'System / Legacy',family:'"Courier New", monospace',weight:700},
  {id:'modern',name:'Century Gothic',category:'System / Legacy',family:'"Century Gothic", Futura, Arial, sans-serif',weight:700},
  {id:'slab',name:'Rockwell',category:'System / Legacy',family:'Rockwell, "Courier New", serif',weight:700}
];
function usdotFont(id){return usdotFonts.find(font=>font.id===id)||usdotFonts[0];}
function usdotFontPicker(){
  const selected=usdotFonts[0],groups=[...new Set(usdotFonts.map(font=>font.category))];
  return '<input type="hidden" name="usdot_style" value="'+selected.id+'"><details class="usdot-font-picker"><summary><span><small>Font style</small><strong class="usdot-font-current usdot-font-'+selected.id+'">'+selected.name+'</strong></span><span class="usdot-font-current-sample usdot-font-'+selected.id+'">USDOT 1234567</span></summary><div class="usdot-font-menu">'+groups.map(group=>'<section><h4>'+group+'</h4><div class="usdot-font-grid">'+usdotFonts.filter(font=>font.category===group).map(font=>'<button type="button" class="usdot-font-option usdot-font-'+font.id+'" data-action="usdot-font" data-font="'+font.id+'"><strong>'+font.name+'</strong><span>USDOT 1234567</span></button>').join('')+'</div></section>').join('')+'</div></details>';
}
function usdotSizeBlock(cfg){
  if(!cfg.usdot_customizer)return '';
  return '<div class="usdot-size-first"><div class="row mb"><span class="step-number">1</span><h3>Choose decal size</h3>'+badge('Inches')+'</div>'+sizeSelector(cfg)+'<div class="divider"></div></div>';
}
function usdotCustomizer(cfg){
  if(!cfg.usdot_customizer)return '';
  const logoFee=Number(cfg.usdot_logo_setup_price||20);
  const logoFeeLabel=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(logoFee);
  const pointSize=(name,value)=>input(name,'Size',value,'number','min="8" max="300" step="1" required inputmode="numeric"');
  const paired=(field,size)=>'<div class="usdot-field-pair">'+field+size+'</div>';
  const handles='<span class="usdot-transform-handle usdot-resize-handle" data-usdot-transform="resize" title="Drag to resize" aria-hidden="true"></span><span class="usdot-rotate-stem" aria-hidden="true"></span><span class="usdot-transform-handle usdot-rotate-handle" data-usdot-transform="rotate" title="Drag to rotate" aria-hidden="true"></span>';
  const textItem=(key,cls,text)=>'<div class="usdot-preview-item '+cls+'" data-usdot-key="'+key+'"><span class="usdot-preview-content">'+text+'</span>'+handles+'</div>';
  return '<div class="usdot-config"><div class="row mb"><span class="step-number">2</span><div><h3>Build your USDOT decal</h3><p class="field-hint">Select any item in the preview. Drag it to move, drag the corner to resize, and drag the round handle to rotate.</p></div></div>'+
    '<div class="usdot-identity-choice"><label><input type="radio" name="usdot_identity" value="text" checked> Lettering only <small>Base price</small></label><label><input type="radio" name="usdot_identity" value="logo"> Company logo <small>+'+logoFeeLabel+' setup</small></label></div>'+
    '<div class="usdot-text-identity">'+paired(input('company_name','Company name','','text','maxlength="80" placeholder="Company name"'),pointSize('usdot_company_points',56))+'</div>'+
    '<div class="usdot-logo-identity" hidden><label class="field"><span>Company logo</span><input id="usdot-logo-file" name="usdot_logo_file" type="file" accept="image/png,image/jpeg,image/webp"></label>'+input('usdot_logo_width','Logo width (%)',42,'number','min="10" max="95" step="1" inputmode="numeric"')+'<p class="field-hint">PNG with a transparent background works best.</p><div class="notice info usdot-color-disclaimer"><strong>Logo pricing:</strong> A company logo adds '+logoFeeLabel+' for logo setup. Full-color artwork is not included in the logo setup charge and will cost more. Multicolor, gradients, photographic, or unusually complex artwork may also require additional pricing. We will confirm the additional charge before production.</div></div>'+
    paired(input('phone_line','Phone number (optional)','','tel','maxlength="40" placeholder="(813) 555-0123"'),pointSize('usdot_phone_points',30))+
    paired(input('usdot_number','USDOT number','','text','required maxlength="20" placeholder="1234567"'),pointSize('usdot_number_points',72))+
    paired(input('license_line','Other licenses (optional)','','text','maxlength="100" placeholder="MC 123456 · FL 987654"'),pointSize('usdot_license_points',30))+
    paired(input('location_line','City / State or extra line (optional)','','text','maxlength="80" placeholder="Tampa, FL"'),pointSize('usdot_location_points',32))+
    usdotFontPicker()+'<div class="fields usdot-color-row">'+input('usdot_text_color','Letter color','#111111','color')+'</div>'+
    '<div class="usdot-preview" id="usdot-preview" aria-label="Live USDOT decal preview">'+
      textItem('company','usdot-preview-company','YOUR COMPANY')+
      '<div class="usdot-preview-item usdot-preview-logo" data-usdot-key="logo" hidden><img class="usdot-preview-content" alt="Uploaded company logo">'+handles+'</div>'+
      textItem('phone','usdot-preview-phone','')+
      textItem('number','usdot-preview-number','USDOT 1234567')+
      textItem('licenses','usdot-preview-licenses','')+
      textItem('location','usdot-preview-location','')+
    '</div><button type="button" class="btn light small mt-sm" data-action="usdot-reset-layout">Reset transforms</button>'+
    '<p class="field-hint">Move, resize, and rotate every line or logo independently. The print-ready file uses these exact transforms.</p></div><div class="divider"></div>';
}
const usdotPositions={
  company:{x:50,y:16,rotation:0},logo:{x:50,y:20,rotation:0},phone:{x:50,y:33,rotation:0},
  number:{x:50,y:51,rotation:0},licenses:{x:50,y:69,rotation:0},location:{x:50,y:85,rotation:0}
};
let usdotLogoDraft=null,usdotSelectedKey='number';
function usdotIdentity(){
  const form=$('#calculator');return form?.querySelector('input[name="usdot_identity"]:checked')?.value||'text';
}
function usdotPosition(key){return usdotPositions[key]||{x:50,y:50,rotation:0};}
function usdotSizeField(key){
  return {company:'usdot_company_points',phone:'usdot_phone_points',number:'usdot_number_points',licenses:'usdot_license_points',location:'usdot_location_points',logo:'usdot_logo_width'}[key]||'';
}
function resetUsdotPositions(){
  Object.assign(usdotPositions,{
    company:{x:50,y:16,rotation:0},logo:{x:50,y:20,rotation:0},phone:{x:50,y:33,rotation:0},
    number:{x:50,y:51,rotation:0},licenses:{x:50,y:69,rotation:0},location:{x:50,y:85,rotation:0}
  });
  const form=$('#calculator');
  if(form){
    const defaults={company:56,phone:30,number:72,licenses:30,location:32};
    Object.entries(defaults).forEach(([key,value])=>{const field=form.elements[usdotSizeField(key)];if(field)field.value=value;});
    if(form.elements.usdot_logo_width)form.elements.usdot_logo_width.value=42;
  }
  updateUsdotPreview();
}
async function loadUsdotLogo(file){
  if(!file){usdotLogoDraft=null;updateUsdotPreview();return;}
  if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw new Error('Upload a PNG, JPG, or WebP logo.');
  if(file.size>10*1024*1024)throw new Error('Logo files must be 10 MB or smaller.');
  const raw=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('Unable to read that logo.'));reader.readAsDataURL(file);});
  const image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('Unable to open that logo image.'));im.src=raw;});
  const maxSide=1200,scale=Math.min(1,maxSide/Math.max(image.width,image.height)),canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
  canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
  const dataUrl=canvas.toDataURL(file.type==='image/jpeg'?'image/jpeg':'image/png',.92);
  usdotLogoDraft={id:crypto.randomUUID(),name:file.name,type:file.type,data_url:dataUrl};
  usdotSelectedKey='logo';updateUsdotPreview();
}
function updateUsdotPreview(){
  const form=$('#calculator'),preview=$('#usdot-preview');if(!form||!preview)return;
  const identity=usdotIdentity(),company=(form.elements.company_name?.value||'YOUR COMPANY').toUpperCase();
  const phone=(form.elements.phone_line?.value||'').toUpperCase();
  const number=(form.elements.usdot_number?.value||'1234567').toUpperCase().replace(/^USDOT\s*/,'');
  const licenses=(form.elements.license_line?.value||'').toUpperCase();
  const location=(form.elements.location_line?.value||'').toUpperCase();
  const selectedFont=usdotFont(form.elements.usdot_style?.value||'montserrat');preview.dataset.style=selectedFont.id;
  const pointSizes={company:Number(form.elements.usdot_company_points?.value)||56,phone:Number(form.elements.usdot_phone_points?.value)||30,number:Number(form.elements.usdot_number_points?.value)||72,licenses:Number(form.elements.usdot_license_points?.value)||30,location:Number(form.elements.usdot_location_points?.value)||32};
  preview.style.color=form.elements.usdot_text_color?.value||'#111111';
  const width=Math.max(1,Number(form.elements.width?.value)||18),height=Math.max(1,Number(form.elements.height?.value)||12);
  preview.style.aspectRatio=width+' / '+height;
  const values={company,phone,number:'USDOT '+number,licenses,location};
  Object.entries(values).forEach(([key,value])=>{
    const item=$('[data-usdot-key="'+key+'"]',preview),content=$('.usdot-preview-content',item);if(!item||!content)return;
    content.textContent=value;item.hidden=(key==='company'&&identity!=='text')||(['phone','licenses','location'].includes(key)&&!value);
    content.style.fontFamily=selectedFont.family;content.style.fontWeight=selectedFont.weight;content.style.fontSize=(Math.max(8,Math.min(300,pointSizes[key]))*.42)+'px';
  });
  const logo=$('[data-usdot-key="logo"]',preview),logoImage=$('.usdot-preview-content',logo),logoMode=identity==='logo';
  if(logo&&logoImage){
    logo.hidden=!logoMode||!usdotLogoDraft;logoImage.src=usdotLogoDraft?.data_url||'';
    logo.style.width=Math.max(10,Math.min(95,Number(form.elements.usdot_logo_width?.value)||42))+'%';
  }
  $('.usdot-text-identity')?.toggleAttribute('hidden',identity!=='text');
  $('.usdot-logo-identity')?.toggleAttribute('hidden',identity!=='logo');
  all('[data-usdot-key]',preview).forEach(item=>{
    const p=usdotPosition(item.dataset.usdotKey);
    item.style.left=p.x+'%';item.style.top=p.y+'%';item.style.transform='translate(-50%,-50%) rotate('+Number(p.rotation||0)+'deg)';
    item.classList.toggle('selected',item.dataset.usdotKey===usdotSelectedKey&&!item.hidden);
  });
}

function vehicleDetailsCustomizer(cfg){
  if(!cfg.vehicle_details_required)return '';
  const packages=cfg.tint_package_selector&&cfg.coverage_options?.length?cfg.coverage_options.map(o=>[o.id,o.label]):[['standard','Standard — 4 side windows + front and rear windshields'],['large_extra','Large glass or extra windows — final price reviewed']];
  return '<div class="vehicle-details-config"><div class="row mb"><span class="step-number">1</span><div><h3>Tell us about the vehicle</h3><p class="field-hint">Year, make and model are required so we can confirm the glass and final fit.</p></div></div><div class="fields three">'+input('vehicle_year','Vehicle year','','number','min="1900" max="2100" step="1" required placeholder="2024"')+input('vehicle_make','Vehicle make','','text','required maxlength="50" placeholder="Ford"')+input('vehicle_model','Vehicle model','','text','required maxlength="60" placeholder="Transit"')+'</div>'+select('window_package','Tint package',packages,packages[0][0])+'</div><div class="divider"></div>';
}
function coverageIcon(id,trailer=false,vehicleType=''){
  const options=trailer?['lettering','partial','sides','sides_rear','three_quarter','full']:['spot','doors','hood','roof','half','three_quarter','full'];
  const index=Math.max(0,options.indexOf(id)),rows=trailer?2:3;
  const x=(index%3)*50,y=Math.floor(index/3)*100/(rows-1);
  const kind=trailer?'trailer':vehicleType==='pickup'?'pickup':vehicleType==='car'?'sedan':vehicleType==='cargo_van'?'van':'vehicle';
  return '<span class="coverage-photo coverage-photo-'+kind+'" style="background-position:'+x+'% '+y+'%" aria-hidden="true"></span>';
}
function updateCoverageVisuals(){
  const form=$('#calculator');
  if(!form)return;
  const product=state.catalog.products.find(p=>p.id===state.selectedProduct);
  const trailer=String(product?.name||'').toLowerCase()==='trailer / food truck wraps';
  const vehicleType=form.elements.vehicle_type?.value||'';
  all('.coverage-card',form).forEach(card=>{
    const option=$('input[name="coverage_option"]',card);
    const van=vehicleType==='cargo_van',largeDecals=van&&option.value==='doors';
    const original=(product?.config.coverage_options||[]).find(item=>item.id===option.value);
    card.hidden=van&&(option.value==='hood'||option.value==='roof');
    $('strong',card).textContent=largeDecals?'Large decals':(original?.label||'');
    $('small',card).textContent=largeDecals?'Large individual graphics across the van side panels.':(original?.description||'');
    $('.coverage-visual',card).innerHTML=coverageIcon(option.value,trailer,vehicleType);
  });
  const selected=form.querySelector('input[name="coverage_option"]:checked');
  if(selected?.closest('.coverage-card').hidden){
    selected.checked=false;
    const fallback=all('input[name="coverage_option"]',form).find(option=>!option.closest('.coverage-card').hidden);
    if(fallback)fallback.checked=true;
  }
  all('.coverage-card',form).forEach(card=>card.classList.toggle('selected',!!$('input[name="coverage_option"]',card).checked));
  const roofAddon=$('#roof-wrap-addon',form),fullSelected=form.querySelector('input[name="coverage_option"]:checked')?.value==='full';
  if(roofAddon){roofAddon.hidden=!fullSelected;if(!fullSelected)form.elements.include_roof_wrap.checked=false;}
}
function coverageCustomizer(cfg){
  if(!cfg.coverage_options?.length||cfg.tint_package_selector)return '';
  const trailer=(cfg.vehicle_type_options||[]).some(o=>['small_trailer','large_trailer','food_truck','box_truck'].includes(o.id));
  const defaultType=trailer?(cfg.vehicle_type_options?.[0]?.id||''):(cfg.vehicle_type_options?.find(o=>o.id==='cargo_van')?.id||cfg.vehicle_type_options?.[0]?.id||'');
  const cards=cfg.coverage_options.map((o,i)=>'<label class="coverage-card '+(i===0?'selected':'')+'"><input type="radio" name="coverage_option" value="'+esc(o.id)+'" '+(i===0?'checked':'')+'><span class="coverage-visual">'+coverageIcon(o.id,trailer,defaultType)+'</span><strong>'+esc(o.label)+'</strong><small>'+esc(o.description||'')+'</small></label>').join('');
  const types=cfg.vehicle_type_options?.length?select('vehicle_type',trailer?'Trailer / truck type':'Vehicle type',cfg.vehicle_type_options.map(o=>[o.id,o.label]),defaultType):'';
  const roofAddon=trailer?'':'<label id="roof-wrap-addon" class="notice info mt" hidden><input type="checkbox" name="include_roof_wrap"> Include roof wrap with full wrap (+20% coverage)</label>';
  return '<div class="coverage-config"><div class="row between mb"><div><h3>Choose wrap coverage</h3><p class="field-hint">Pick the closest visual coverage. We review exact panels before production.</p></div></div><div class="coverage-grid">'+cards+'</div>'+roofAddon+'<div class="mt">'+types+'</div><div class="row mt mb"><h3>Approximate dimensions <span class="muted tiny">(optional)</span></h3></div><div class="fields">'+input('approx_width',trailer?'Approx side length (in)':'Approx graphic length (in)','','number','min="1" max="1000" step=".1"')+input('approx_height','Approx height (in)','','number','min="1" max="300" step=".1"')+'</div></div><div class="divider"></div>';
}
function isAFrameProduct(product){return product?.name==='A-Frame inserts';}
function quantityHeading(product,cfg){return cfg.quantity_only&&(cfg.is_wrap||cfg.vehicle_details_required)&&!isAFrameProduct(product)?'Choose vehicle count':'Choose quantity';}
function materialControl(product,cfg){
  if(!cfg.material_options?.length)return '';
  if(isAFrameProduct(product))return `<div class="row mt mb"><span class="step-number">3</span><h3>Add optional frame</h3></div><label class="notice info"><input type="checkbox" name="add_frame"> Add A-frame stand (+$99)</label>`;
  if(product?.name==='Acrylic Signs')return `<div class="row mt mb"><span class="step-number">3</span><h3>Choose acrylic color</h3></div>${select('material','Acrylic',cfg.material_options.map(o=>[o.id,o.label]),cfg.material_options.find(o=>o.default)?.id||cfg.material_options[0].id)}`;
  return `<div class="row mt mb"><span class="step-number">${cfg.supports_installation?'3':cfg.supports_multiple_dimensions?'2':'3'}</span><h3>Choose material</h3></div>${select('material','Material',cfg.material_options.map(o=>[o.id,o.label]),cfg.material_options.find(o=>o.default)?.id||cfg.material_options[0].id)}`;
}
function acrylicOptionsControl(product,cfg){
  if(product?.name!=='Acrylic Signs')return '';
  const thickness=cfg.thickness_options||[],mounting=cfg.mounting_options||[];
  return `<div class="row mt mb"><span class="step-number">4</span><h3>Choose thickness</h3></div>${select('acrylic_thickness','Thickness',thickness.map(o=>[o.id,o.label]),thickness.find(o=>o.default)?.id||thickness[0]?.id||'')}<div class="row mt mb"><span class="step-number">5</span><h3>Choose mounting</h3></div>${select('acrylic_mounting','Mounting / service',mounting.map(o=>[o.id,o.label]),mounting.find(o=>o.default)?.id||mounting[0]?.id||'')}<p class="field-hint mt-sm">Standoff hardware adds $25. Installation is quoted after we review the wall, height and access details.</p>`;
}
async function calculatorView(){
  if(!state.catalog)state.catalog=await api('/api/catalog');
  const products=state.catalog.products;
  const identity=state.catalog.shop;
  const categoryOrder=[...new Set([...(identity.storefront_category_order||'').split(',').map(c=>c.trim()).filter(c=>storefrontCategories.includes(c)),...storefrontCategories])];
  const availableCategories=categoryOrder.filter(c=>products.some(p=>(p.config.storefront_categories||[]).includes(c)));
  if(identity.storefront_category_order&&!sessionStorage.getItem('storefront_category')&&!state.selectedProduct)state.selectedCategory=availableCategories[0];
  if(!availableCategories.includes(state.selectedCategory))state.selectedCategory=availableCategories[0]||'Storefront';
  const visibleProducts=storefrontProductsFor(products,state.selectedCategory).sort((a,b)=>storefrontProductRank(a,state.selectedCategory)-storefrontProductRank(b,state.selectedCategory));
  const product=visibleProducts.find(p=>p.id===state.selectedProduct)||visibleProducts[0]||products[0];
  if(product?.config.sticker_pack)return shop.packView(product);
  if(!product){app.innerHTML=publicHeader()+'<main class="public-page"><div class="empty">No public products are available yet. Please contact the shop.</div></main>';return;}
  state.selectedProduct=product.id;
  setPublicSeo(location.pathname.startsWith('/products/')?product:null);
  const cfg=product.config;
  const manualSignQuantity = ['3d-printed-desk-logo-sign', 'raised-3d-logo-wall-sign', 'illuminated-3d-logo-sign', 'illuminated-house-and-building-numbers'].includes(productSlug(product));
  const simpleSignSize = manualSignQuantity && cfg.quantity_only;
  const quantities = manualSignQuantity ? [] : quantityChoices(cfg);
  const qty=1;
  const galleryImages=state.catalog.is_primary_storefront?realWorkPhotosFor(productSlug(product)):[];
  app.innerHTML=publicHeader()+`<main class="public-page"><section class="hero"><div><div class="eyebrow">${esc(identity.storefront_eyebrow||identity.shop_name+' / SIGNS / STICKERS / WRAPS')}</div><h1>${identity.storefront_heading?esc(identity.storefront_heading):'Big ideas.<br><em>Made to stick.</em>'}</h1><p>${esc(identity.storefront_description||'Choose your size. Get your price. Make it yours. Order standard prints online, or let us quote your next wrap or installation.')}</p></div><div class="hero-stamp">${identity.storefront_stamp?esc(identity.storefront_stamp):'CUSTOM PRINT.<br>TAMPA SPIRIT.<span>YOUR BRAND.</span>'}</div></section>${state.catalog.checkout?.test_mode?'<div class="notice mb">Test storefront: sample pricing and test payments only. No live customer charges.</div>':''}<div class="storefront-category-tabs">${availableCategories.map(c=>`<button class="${c===state.selectedCategory?'active':''}" data-action="choose-category" data-category="${esc(c)}">${esc(c)}</button>`).join('')}</div><section class="public-grid"><aside class="product-rail"><div class="eyebrow mb" style="padding-left:12px">${esc(state.selectedCategory)}</div>${storefrontProductRail(visibleProducts,state.selectedCategory,product.id)}</aside><section class="panel"><div class="product-preview ${productImageKind(product)?'has-product-example':''} ${galleryImages.length?'product-gallery-preview':''}" data-product-preview data-product-slug="${esc(productSlug(product))}">${galleryImages.length?productGalleryMarkup(productSlug(product),publicProductName(product),productImage(product)||'<div class="preview-shape"><img src="/static/brand/tampa-black.png" alt="Tampa Signs and Stickers sample print"></div>',galleryImages):productImage(product)||'<div class="preview-shape"><img src="/static/brand/tampa-black.png" alt="Tampa Signs and Stickers sample print"></div><span class="preview-label">Your artwork. Your size. Your style.</span>'}</div><h1 class="product-page-title">${esc(publicProductName(product))}</h1><p class="muted mt-sm" style="font-size:12px">${esc(cfg.description)}</p><div class="divider"></div><form id="calculator" data-form="calculator">${coverageCustomizer(cfg)}${usdotSizeBlock(cfg)}${usdotCustomizer(cfg)}${vehicleDetailsCustomizer(cfg)}${cfg.supports_installation&&product.name!=='Acrylic Signs'?`<div class="row mb"><span class="step-number">1</span><h3>How do you need it?</h3></div><label class="field mb"><span>Vehicle wrap service</span><select name="installation_requested"><option value="false">Print only — I have a ready-to-print file</option><option value="true">Print + installation — request a wrap quote</option></select></label><div class="row mb"><span class="step-number">2</span><h3>Set your print size</h3>${badge('Inches')}</div>`:cfg.usdot_customizer?'':`<div class="row mb"><span class="step-number">1</span><h3>${cfg.finished_apparel?'Choose garment options':simpleSignSize?'Size':'Set your size'}</h3>${simpleSignSize?'':badge(cfg.finished_apparel?'Garments':'Inches')}</div>`}${cfg.supports_multiple_dimensions?`<div id="wrap-dimensions" class="stack-sm">${wrapDimensionRow(cfg,0,cfg.default_width,cfg.default_height,1)}</div><button type="button" class="btn light small mt-sm" data-action="add-wrap-dimension">${icon('plus','icon-sm')} ${cfg.supports_installation?'Add another size / panel':'Add another window / panel'}</button>`:`${cfg.quantity_only?`<input type="hidden" name="width" value="${esc(cfg.default_width)}"><input type="hidden" name="height" value="${esc(cfg.default_height)}">${simpleSignSize ? `<p>${esc(cfg.default_width)} × ${esc(cfg.default_height)} in.</p>` : `<div class="notice info">${esc(cfg.quantity_only_note||"Starting estimate. Final pricing is reviewed by the shop.")}</div>`}`:(cfg.usdot_customizer?'':(cfg.placement_options?.length?placementSelector(cfg):sizeSelector(cfg)))}<div class="row mt mb"><span class="step-number">${cfg.usdot_customizer?'3':'2'}</span><h3>${quantityHeading(product,cfg)}</h3></div>${quantities.length ? `<div class="quantity-grid">${quantities.map(q=>`<button type="button" class="quantity-btn ${q===qty?'active':''}" data-action="quantity" data-value="${q}">${num(q)}</button>`).join('')}</div>` : ''}<div class="mt-sm">${input('quantity',manualSignQuantity ? 'Quantity' : 'Custom quantity',qty,'number',`min="1" max="${cfg.max_quantity}" step="1" required`)}</div>`}${productSlug(product)==='illuminated-house-and-building-numbers'?input('address_characters','Numbers or letters to display','','text','maxlength="80" placeholder="Example: 3642 or Building 2B"'):''}${materialControl(product,cfg)}${acrylicOptionsControl(product,cfg)}${cfg.lamination_options?.length?`<div class="row mt mb"><span class="step-number">${cfg.supports_installation?'4':cfg.supports_multiple_dimensions?'3':'3'}</span><h3>Choose finish</h3></div>${select('lamination','Lamination',cfg.lamination_options.map(o=>[o.id,o.label]),cfg.lamination_options.find(o=>o.default)?.id||cfg.lamination_options[0].id)}`:''}<div id="calc-feedback" class="form-error"></div></form>${cfg.artwork_upload_disabled?'':`<p class="field-hint mt">${cfg.apparel_kind?.startsWith('embroidered_')?'Your uploaded logo and digital mockup will be attached to the project for shop digitizing and proofing.':cfg.is_wrap?'Attach wrap artwork, logos or reference files using Upload Design.':cfg.supports_multiple_dimensions?'Multiple window designs are welcome. Attach separate pane files or a multi-page PDF.':'One design per order. Wraps, installation and sizes outside the listed limits need a custom quote.'}</p>`}</section><aside class="panel estimate-card"><div class="estimate-head"><div class="eyebrow" id="estimate-heading">YOUR PRICE</div><div class="metric large" id="estimate-total">...</div><small id="estimate-unit">Calculating your project</small></div><div class="mt" id="estimate-details"></div><button class="btn primary wide mt" data-action="request-order" id="continue-btn" disabled>Continue to artwork ${icon('arrow')}</button><p class="tiny muted mt-sm">${esc(state.catalog.shop.quote_note)}</p><div class="divider"></div><div class="benefit">${icon('check')}<span>Review your proof before production.</span></div><div class="benefit">${icon('credit')}<span>Secure checkout for eligible print orders.</span></div><div class="benefit">${icon('tasks')}<span>Simple order updates, start to finish.</span></div></aside></section><section class="product-help-grid" aria-label="Project help"><article class="product-help-card product-help-card-featured"><div><div class="eyebrow">NOT SURE WHAT TO ORDER?</div><h2>Help me choose</h2><p>Tell us what you are branding and we’ll guide you to the right product and ordering path.</p></div><button class="btn primary" data-action="help-choose">Find the right product ${icon('arrow','icon-sm')}</button></article><article class="product-help-card"><div><div class="eyebrow">DESIGN HELP</div><h2>Need design?</h2><p>Send your logo, references and project details and we’ll quote the design work.</p></div><button class="btn light" data-action="design-quote">Request design quote ${icon('arrow','icon-sm')}</button></article><article class="product-help-card"><div><div class="eyebrow">CUSTOM PROJECTS</div><h2>Custom project?</h2><p>For unusual materials, dimensional signs, fleet work, bulk orders, or anything outside the catalog.</p></div><button class="btn light" data-action="custom-quote">Request custom quote ${icon('arrow','icon-sm')}</button></article></section><footer class="public-footer"><span>${esc(identity.brand_custom?identity.shop_name+' / Make your mark.':'TAMPA SIGNS AND STICKERS / Make your mark.')}</span><span class="public-footer-links"><button class="footer-link" data-action="${state.wholesaleToken?'wholesale-clear':'wholesale-login'}">${state.wholesaleToken?'Wholesale: '+esc(state.wholesaleName||'signed in'):'Wholesale pricing'}</button><a href="/terms">Artwork & sizing terms</a><a href="/staff">Staff login</a></span><span>${esc(state.catalog.shop.contact_email||'Tampa Signs and Stickers')} ${esc(state.catalog.shop.contact_phone||'')}</span></footer></main>`;
  // Sticker packs: photography on the left, calculator and pricing on the right.
  // Keep the existing form and estimate nodes intact so their event handlers still work.
  if(productSlug(product)==='sticker-packs'){
    const grid=app.querySelector('.public-grid');
    const galleryPanel=grid?.querySelector(':scope > section.panel');
    const preview=galleryPanel?.querySelector('[data-product-preview]');
    const estimate=grid?.querySelector(':scope > aside.estimate-card');
    if(grid&&galleryPanel&&preview&&estimate){
      grid.classList.add('sticker-pack-layout');
      galleryPanel.classList.add('sticker-pack-gallery-panel');
      const configPanel=document.createElement('section');
      configPanel.className='panel sticker-pack-config-panel';
      while(preview.nextSibling)configPanel.appendChild(preview.nextSibling);
      const orderColumn=document.createElement('div');
      orderColumn.className='sticker-pack-order-column';
      orderColumn.append(configPanel,estimate);
      grid.appendChild(orderColumn);
    }
  }
  setupProductPhotoGallery(app);
  const realProject=realWorkProductSection(product);
  if(realProject)$('.public-grid')?.insertAdjacentHTML('afterend',realProject);
  const reviewHost=document.createElement('section');reviewHost.id='product-reviews';reviewHost.className='product-reviews-section';
  const reviewAnchor=document.querySelector('.real-work-detail')||document.querySelector('.public-grid');
  reviewAnchor?.insertAdjacentElement('afterend',reviewHost);
  await loadProductReviews(product.id);
  const heroHeading=$('.hero h1');
  if(heroHeading){const visualHeading=document.createElement('div');visualHeading.className='hero-title';visualHeading.innerHTML=heroHeading.innerHTML;heroHeading.replaceWith(visualHeading);}
  const productRail=$('.product-rail');
  if(productRail){productRail.classList.toggle('grouped',['Storefront','Events'].includes(state.selectedCategory));productRail.innerHTML=`<div class="eyebrow mb" style="padding-left:12px">${esc(state.selectedCategory)}</div>${storefrontProductRail(visibleProducts,state.selectedCategory,product.id)}`;}
  const serviceSelect=$('#calculator select[name="installation_requested"]');
  if(serviceSelect&&!serviceSelect.querySelector('option[value="design_quote"]'))serviceSelect.options.add(new Option('Print only — I need a design quote','design_quote'),1);
  const preset=$('#calculator select[name="size_preset"]');if(preset){$('#calculator').elements.width.readOnly=preset.value!=='custom';$('#calculator').elements.height.readOnly=preset.value!=='custom';}
  const placement=$('#calculator select[name="placement"]');if(placement){$('#calculator').elements.width.readOnly=placement.value!=='custom';$('#calculator').elements.height.readOnly=placement.value!=='custom';}
  shop?.setupProduct(product);
  updateCoverageVisuals();
  updateUsdotPreview();
  await recalculate();
}
function wrapDimensionRow(cfg,index,width='',height='',quantity=1){return `<div class="dimension-row" data-wrap-dimension><div class="fields three">${input('wrap_width_'+index,'Width (in)',width,'number',`min="${cfg.min_width||0.1}" max="10000" step="0.01" required`)}${input('wrap_height_'+index,'Height (in)',height,'number',`min="${cfg.min_height||0.1}" max="10000" step="0.01" required`)}${input('wrap_quantity_'+index,'Qty',quantity,'number',`min="1" max="${cfg.max_quantity||100000}" step="1" required`)}</div>${index?'<button type="button" class="btn light small" data-action="remove-wrap-dimension">Remove</button>':''}</div>`;}
function currentItems(){
  const f=$('#calculator'),product=state.catalog.products.find(p=>p.id===state.selectedProduct);
  if(product?.config.finished_apparel)return [shop.shirtItem()];
  const acrylicMounting=f.elements.acrylic_mounting?.value||'',acrylicThickness=f.elements.acrylic_thickness?.value||'',service=f.elements.service_request?.value||f.elements.installation_requested?.value||'',install=acrylicMounting==='installation'||service==='installation'||service==='true',designRequested=service==='design_quote';
  const lamination=f.elements.lamination?.value||'',material=f.elements.add_frame?.checked?'with_frame':(f.elements.material?.value||''),coverageInput=f.querySelector('input[name="coverage_option"]:checked'),coverageSelect=f.elements.window_package,coverage=coverageInput?.value||coverageSelect?.value||'',vehicleType=f.elements.vehicle_type?.value||'',coverageLabel=coverageInput?.closest('.coverage-card')?.querySelector('strong')?.textContent||coverageSelect?.selectedOptions?.[0]?.textContent||'',vehicleLabel=f.elements.vehicle_type?.selectedOptions?.[0]?.textContent||'',approxW=f.elements.approx_width?.value||'',approxH=f.elements.approx_height?.value||'',placementLabel=f.elements.placement?.value==='custom'?'Custom size':(f.elements.placement?.selectedOptions?.[0]?.textContent||'');
  const includeRoof=!!f.elements.include_roof_wrap?.checked;
  const wrapDesc=coverage?('Coverage: '+coverageLabel+(includeRoof?' + roof wrap':'')+(vehicleLabel?' | Type: '+vehicleLabel:'')+(approxW||approxH?' | Approx: '+(approxW||'?')+' x '+(approxH||'?')+' in':'')):'',tintDesc=product?.config.vehicle_details_required?('Vehicle: '+(f.elements.vehicle_year?.value||'')+' '+(f.elements.vehicle_make?.value||'')+' '+(f.elements.vehicle_model?.value||'')+' | Tint package: '+coverageLabel):'',acrylicDesc=product?.name==='Acrylic Signs'?[f.elements.material?.selectedOptions?.[0]?.textContent&&('Acrylic: '+f.elements.material.selectedOptions[0].textContent),f.elements.acrylic_thickness?.selectedOptions?.[0]?.textContent&&('Thickness: '+f.elements.acrylic_thickness.selectedOptions[0].textContent),f.elements.acrylic_mounting?.selectedOptions?.[0]?.textContent&&('Mounting: '+f.elements.acrylic_mounting.selectedOptions[0].textContent)].filter(Boolean).join(' | '):'';
  const usdot=product?.config.usdot_customizer?{identity:usdotIdentity(),company:f.elements.company_name?.value||'',phone:f.elements.phone_line?.value||'',number:f.elements.usdot_number?.value||'',licenses:f.elements.license_line?.value||'',location:f.elements.location_line?.value||'',style:f.elements.usdot_style?.value||'montserrat',font_sizes:{company:f.elements.usdot_company_points?.value||'56',phone:f.elements.usdot_phone_points?.value||'30',number:f.elements.usdot_number_points?.value||'72',licenses:f.elements.usdot_license_points?.value||'30',location:f.elements.usdot_location_points?.value||'32'},positions:structuredClone(usdotPositions),logo_id:usdotLogoDraft?.id||'',logo_name:usdotLogoDraft?.name||'',logo_data_url:usdotLogoDraft?.data_url||'',logo_width:f.elements.usdot_logo_width?.value||'42',text_color:f.elements.usdot_text_color?.value||'#111111'}:null;
  const usdotDesc=usdot?[usdot.identity==='logo'?('Logo: '+(usdot.logo_name||'uploaded')+' (+$'+Number(product.config.usdot_logo_setup_price||20).toFixed(0)+' setup)'):('Company: '+usdot.company),usdot.phone&&'Phone: '+usdot.phone,'USDOT '+usdot.number,usdot.licenses&&'Licenses: '+usdot.licenses,usdot.location,`Style: ${usdot.style}`,`Sizes: company ${usdot.font_sizes.company}pt / USDOT ${usdot.font_sizes.number}pt / secondary ${usdot.font_sizes.phone}pt`,`Letter color: ${usdot.text_color}`].filter(Boolean).join(' | '):'';
  const scopeDesc=usdotDesc||tintDesc||wrapDesc||acrylicDesc||(placementLabel?'Placement: '+placementLabel:'');
  const desc=[f.elements.address_characters?.value && ('Address characters: '+f.elements.address_characters.value),scopeDesc,designRequested?'Design quote requested':''].filter(Boolean).join(' | ');
  const acrylicFields=product?.name==='Acrylic Signs'?{acrylic_thickness:acrylicThickness,acrylic_mounting:acrylicMounting}:{};
  const base={product_id:state.selectedProduct,description:desc,installation_requested:install,design_requested:designRequested,lamination,material,coverage_option:coverage,include_roof_wrap:includeRoof,vehicle_type:vehicleType,...acrylicFields,...(usdot?{usdot_design:usdot}:{})};
  if(product?.config.supports_multiple_dimensions)return all('[data-wrap-dimension]',f).map((row,i)=>{const inputs=all('input',row);return {...base,width:inputs[0].value,height:inputs[1].value,quantity:inputs[2].value,description:desc||((product.category==='Windows'?'Window / panel ':'Panel ')+(i+1))};});
  return [{...base,width:f.elements.width.value,height:f.elements.height.value,quantity:f.elements.quantity.value}];
}
async function recalculate(){
  if(!$('#calculator'))return;
  const sequence=++state.calcSequence || (state.calcSequence=1);
  // Users often clear a dimension or quantity before typing a replacement.
  // Do not submit an incomplete form to the pricing API or show a stale quote.
  const form=$('#calculator');
  const invalidNumber=[...form.querySelectorAll('input[type="number"]')].some(input=>!input.checkValidity());
  if(invalidNumber){
    state.quote=null;state.currentQuoteItems=[];state.canBuy=false;
    if($('#calc-feedback'))$('#calc-feedback').textContent='Enter a valid size and quantity to update your price.';
    if($('#estimate-total'))$('#estimate-total').textContent='--';
    if($('#continue-btn'))$('#continue-btn').disabled=true;
    return;
  }
  const items=currentItems();
  try{
    const q=await api('/api/calculate','POST',{items,wholesale_token:state.wholesaleToken});
    if(sequence!==state.calcSequence || !$('#estimate-total'))return;
    state.quote=q;state.currentQuoteItems=items;$('#calc-feedback').textContent='';
    $('#estimate-total').textContent=q.lines[0].quote_only&&q.subtotal_cents===0?'Custom quote':money(q.subtotal_cents);
    $('#estimate-unit').textContent=q.lines[0].quote_only?'Final price after shop review':items.length>1?`${items.length} sizes / panels`:`About ${money(q.lines[0].price_per_item_cents)} per item`;
    const totalSqft=q.lines.reduce((a,l)=>a+Number(l.net_sqft),0);const lamLabel=q.lines[0]?.lamination_label||'',materialLabel=q.lines[0]?.material_label||'',coverageLabel=q.lines[0]?.coverage_label||'',vehicleTypeLabel=q.lines[0]?.vehicle_type_label||'',acrylicThicknessLabel=q.lines[0]?.acrylic_thickness_label||'',acrylicMountingLabel=q.lines[0]?.acrylic_mounting_label||'';const wholesaleNote=q.wholesale?'<div class="notice good mb"><strong>Wholesale pricing applied</strong><br>'+esc(q.wholesale.name)+'</div>':'';$('#estimate-details').innerHTML=wholesaleNote+`${q.lines[0].finished_apparel?`<div class="line-total"><span class="muted">Garment color</span><strong>${esc(q.lines[0].shirt_color)}</strong></div>`:`<div class="line-total"><span class="muted">Sizes / panels</span><strong>${items.length}</strong></div><div class="line-total"><span class="muted">Net printed area</span><strong>${num(totalSqft)} sq ft</strong></div>`}${q.lines[0].installation_requested?'<div class="line-total"><span class="muted">Service</span><strong>'+(q.lines[0].name==='Acrylic Signs'?'Installation quote':'Print + installation')+'</strong></div>':''}${q.lines[0].design_requested?'<div class="line-total"><span class="muted">Service</span><strong>Print only + design quote</strong></div>':''}${coverageLabel?'<div class="line-total"><span class="muted">Coverage</span><strong>'+esc(coverageLabel)+'</strong></div>':''}${q.lines[0].include_roof_wrap?'<div class="line-total"><span class="muted">Roof</span><strong>Included with full wrap</strong></div>':''}${q.lines[0].digitizing_fee_cents?'<div class="line-total"><span class="muted">Digitizing fee</span><strong>'+money(q.lines[0].digitizing_fee_cents)+'</strong></div>':''}${q.lines[0].usdot_logo_fee_cents?'<div class="line-total"><span class="muted">Company logo setup</span><strong>+'+money(q.lines[0].usdot_logo_fee_cents)+'</strong></div>':''}${vehicleTypeLabel?'<div class="line-total"><span class="muted">Type</span><strong>'+esc(vehicleTypeLabel)+'</strong></div>':''}${materialLabel?'<div class="line-total"><span class="muted">Material</span><strong>'+esc(materialLabel)+'</strong></div>':''}${acrylicThicknessLabel?'<div class="line-total"><span class="muted">Thickness</span><strong>'+esc(acrylicThicknessLabel)+'</strong></div>':''}${acrylicMountingLabel?'<div class="line-total"><span class="muted">Mounting</span><strong>'+esc(acrylicMountingLabel)+'</strong></div>':''}${lamLabel?'<div class="line-total"><span class="muted">Finish</span><strong>'+esc(lamLabel)+'</strong></div>':''}${!q.meets_minimum_order?'<div class="notice mt-sm">Online checkout requires '+money(q.minimum_order_cents)+' across your project. Add this item now and combine it with other items before checkout.</div>':''}<div class="line-total"><span class="muted">Pricing</span>${badge(q.review_required?'Instant estimate / review required':!q.meets_minimum_order?'Below minimum order':state.catalog.checkout?.available?'Ready to order':'Price preview',q.review_required?'orange':!q.meets_minimum_order?'orange':'green')}</div>`;
    const canBuy=!q.review_required&&q.meets_minimum_order&&state.catalog.checkout?.available;
    state.canBuy=canBuy;
    $('#estimate-heading').textContent=q.review_required?'YOUR ESTIMATE':'YOUR PRICE';
    $('#continue-btn').innerHTML='Add to project'+icon('arrow');
    $('#continue-btn').disabled=false;
    all('.quantity-btn').forEach(b=>b.classList.toggle('active',b.dataset.value===String(items[0]?.quantity)));
  }catch(error){if(sequence!==state.calcSequence)return;state.quote=null;$('#calc-feedback').textContent=error.message;$('#continue-btn').disabled=true;$('#estimate-total').textContent='--';}
}
function termsDetails(terms=state.catalog.job_terms,label='Read the full artwork, sizing & production terms'){
  return `<details class="job-terms"><summary>${esc(label)}</summary>${(terms?.sections||[]).map(section=>`<h4 class="mt">${esc(section.title)}</h4><p class="field-hint">${esc(section.text)}</p>`).join('')}<a class="link" href="/terms" target="_blank" rel="noopener">Read all terms on the website ↗</a><p class="field-hint">Version ${esc(terms?.version||'')}</p></details>`;
}
function approvalAgreement(terms,statement){
  return `<section class="approval-agreement"><h3>Artwork approval & terms</h3><p class="field-hint">Review the full terms below, then approve your artwork and accept the terms together.</p>${termsDetails(terms)}${checkbox('confirm',statement,false,'required')}<p class="field-hint">Your name, approval time, artwork version and accepted terms are saved with this order.</p></section>`;
}
async function orderModal(){
  if(!state.quote)return;
  if(belowCheckoutMinimum(state.quote)){showModal('Add items to reach the checkout minimum',`<div class="stack"><p>${esc(minimumCheckoutMessage(state.quote))}</p><a class="btn primary wide" href="/project">Update my project</a><a class="btn light wide" href="/products">Add more products</a></div>`);return;}
  checkoutProof.clear();
  const line=state.quote.lines[0],co=state.catalog.checkout||{},buy=state.canBuy,deferredProof=state.quote.lines.some(line=>line.proof_after_payment);
  const acceptsArtwork=state.currentQuoteItems.some(item=>!state.catalog.products.find(p=>p.id===Number(item.product_id))?.config.artwork_upload_disabled);
  state.orderRequestId=crypto.randomUUID();
  const methods=[...(co.pickup?[['pickup','Local pickup - '+co.pickup_address]]:[]),...(co.shipping?[['shipping','US shipping - '+money(co.shipping_cents)+' + tax']]:[])];
  const wallet=buy?await rewardsUi.checkoutBox():'';
  showModal(buy?(deferredProof?'Review order & checkout':'Review artwork & checkout'):'Tell us about your project',`<form data-form="public-order" class="stack"><div class="notice info"><strong>${state.quote.lines.every(l=>l.quote_only)?'Quote required':money(state.quote.subtotal_cents)}</strong> before tax and shipping · ${state.quote.lines.length} product line(s). ${buy?(deferredProof?'Continue to secure payment now. Your design and shop proof follow payment, with approval required before printing.':'Review your artwork below, approve it once, and continue to secure payment.'):'The shop will confirm the custom scope, quote and artwork before production.'}</div>${buy&&co.test_mode?'<div class="notice">Test checkout is connected. Do not use real card details.</div>':''}<div class="fields">${input('customer_name','Your name',state.customer?.name||'','text','required maxlength="120"')}${input('customer_email','Email',state.customer?.email||state.wholesaleEmail||'','email',`required maxlength="254" ${state.customer?'readonly':''}`)}${input('phone','Phone (optional)','','tel')}${input('title','Project name',state.projectCheckout?'My '+shopName()+' project':line.name,'text','required maxlength="180"')}</div><div class="fields">${input('due_date','Need it by (optional)','','date')}${checkbox('rush_requested','Ask about rush production; availability and any fee are confirmed by the shop.')}</div>${buy?select('fulfillment','How would you like your order?',methods,methods[0]?.[0]):''}<label class="field"><span>Notes for your project</span><textarea name="notes" maxlength="5000" placeholder="Anything we should know about your project?"></textarea></label>${acceptsArtwork?'<label class="field"><span>Artwork (or upload later in your order portal)</span><input name="artwork" type="file" accept=".png,.jpg,.jpeg,.pdf" multiple></label><p class="field-hint">PNG, JPEG or PDF, up to 50 MB per file. Prepress checks may require a higher-quality file; any changed artwork needs approval.</p><section class="checkout-proof-review" id="checkout-preview-review"><p>Preparing your artwork previews…</p></section>':''}<section class="site-survey-choice">${checkbox('site_survey_requested','Request a paid site survey to verify measurements before printing.')}<p class="field-hint">Extra cost is quoted by the shop based on location and scope. We confirm the fee and appointment first. This submits a reviewed quote request and holds printing until measurements are verified.</p>${input('survey_location','Site address (if requesting a survey)','','text','maxlength="500"')}</section>${wallet}${termsDetails()}${checkbox('confirm',state.catalog.job_terms.confirmation,false,'required')}<label class="sr-only">Leave blank<input name="website" tabindex="-1" autocomplete="off"></label>${formFooter(buy?'Continue to secure payment':'Submit project for a quote')}</form>`,true);
  const form=$('form[data-form="public-order"]');
  form.elements.site_survey_requested.onchange=()=>{
    const survey=form.elements.site_survey_requested.checked;
    checkoutProof.resetApproval(form);checkoutProof.updateConsent(form);
    for(const key of ['reward_credit','reward_points'])if(form.elements[key])form.elements[key].disabled=survey;
    if(!buy)form.querySelector('button[type="submit"]').textContent=survey?'Submit project & request survey':'Submit project for a quote';
  };
  if(acceptsArtwork)await checkoutProof.refresh();
}

/* Staff job board and production workspace */
async function loadDashboard(){
  const response=await api('/api/staff/jobs');state.jobs=response.jobs;
  const jobs=state.jobs, active=jobs.filter(j=>j.stage!=='complete'), ready=jobs.filter(j=>j.stage==='ready').length;
  staffShell(`<div class="page-heading"><div><div class="eyebrow mb" style="margin-bottom:8px">THE BIG PICTURE</div><h1>Keep every job moving.</h1><p>Quotes, approvals and production. One connected view.</p></div>${owner()?'<a class="btn primary" href="/staff#new">'+icon('plus')+' Create job</a>':''}</div>${!state.catalog?.shop.rates_live?pricingNotice():''}<div class="kpis"><section class="kpi"><div class="eyebrow">ACTIVE JOBS</div><div class="metric">${active.length}</div><small class="muted">In your shop pipeline</small></section><section class="kpi"><div class="eyebrow">NEED APPROVAL / DESIGN</div><div class="metric">${jobs.filter(j=>j.stage==='prepress').length}</div><small class="muted">Waiting to clear prepress</small></section><section class="kpi"><div class="eyebrow">IN PRODUCTION</div><div class="metric">${jobs.filter(j=>j.stage==='production').length}</div><small class="muted">On the shop floor</small></section><section class="kpi last"><div class="eyebrow">READY TO PRODUCE</div><div class="metric">${ready}</div><small class="muted">Proof + deposit cleared</small></section></div><div class="filter-row"><div class="row"><h3>Job pipeline</h3>${badge(jobs.length+' jobs')}</div><div class="row wrap"><div class="search">${icon('search')}<input id="job-search" placeholder="Search jobs or customers" aria-label="Search jobs"></div><div class="segmented"><button data-action="board-mode" data-value="board" class="${state.boardMode==='board'?'active':''}">Board</button><button data-action="board-mode" data-value="list" class="${state.boardMode==='list'?'active':''}">List</button></div></div></div><div id="job-board"></div><p class="field-hint mt">Showing up to 500 most recent active records. Draft totals are estimates, not paid revenue.</p>`,'dashboard','Job board');
  renderBoard();
}
function reportOrderKind(order){
  if(order.stage==='complete')return 'complete';
  return order.booked?'active':'lead';
}
function reportTrendBins(orders,unit,count,anchorValue){
  const anchor=anchorValue?new Date(anchorValue+'T12:00:00'):new Date();
  const floor=date=>{
    const d=new Date(date);
    if(unit==='day')d.setHours(0,0,0,0);
    if(unit==='week'){d.setHours(0,0,0,0);const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);}
    if(unit==='month'){d.setHours(0,0,0,0);d.setDate(1);}
    if(unit==='year'){d.setHours(0,0,0,0);d.setMonth(0,1);}
    return d;
  };
  const add=(date,amount)=>{
    const d=new Date(date);
    if(unit==='day')d.setDate(d.getDate()+amount);
    if(unit==='week')d.setDate(d.getDate()+amount*7);
    if(unit==='month')d.setMonth(d.getMonth()+amount);
    if(unit==='year')d.setFullYear(d.getFullYear()+amount);
    return d;
  };
  const end=floor(anchor),bins=[];
  for(let i=count-1;i>=0;i--){
    const start=add(end,-i),next=add(start,1);
    let label='';
    if(unit==='day')label=start.toLocaleDateString(undefined,{month:'short',day:'numeric'});
    if(unit==='week')label=start.toLocaleDateString(undefined,{month:'short',day:'numeric'});
    if(unit==='month')label=start.toLocaleDateString(undefined,{month:'short'});
    if(unit==='year')label=String(start.getFullYear());
    bins.push({start,next,label,complete:0,active:0,lead:0,total:0});
  }
  for(const order of orders){
    const created=new Date(order.created_at);if(Number.isNaN(created.getTime()))continue;
    const bin=bins.find(b=>created>=b.start&&created<b.next);if(!bin)continue;
    const kind=reportOrderKind(order);bin[kind]++;bin.total++;
  }
  return bins;
}
const reportTrendOptions={day:{name:'Daily',count:14,period:'14 days'},week:{name:'Weekly',count:12,period:'12 weeks'},month:{name:'Monthly',count:12,period:'12 months'},year:{name:'Yearly',count:5,period:'5 years'}};
function reportTrendChart(option,bins,anchor){
  const total=bins.reduce((sum,b)=>sum+b.total,0),step=Math.max(1,Math.ceil(Math.max(...bins.map(b=>b.total))/4)),max=step*4;
  const left=42,right=916,top=20,bottom=242;
  const x=i=>left+i*(right-left)/(bins.length-1),y=value=>bottom-value/max*(bottom-top);
  const grid=Array.from({length:5},(_,i)=>{const value=i*step,pos=y(value);return `<g class="trend-grid-line"><line x1="${left}" y1="${pos}" x2="${right}" y2="${pos}"/><text x="${left-12}" y="${pos+4}" text-anchor="end">${value}</text></g>`;}).join('');
  const lines=['complete','active','lead'].map(kind=>`<g class="trend-series ${kind}"><path d="${bins.map((b,i)=>`${i?'L':'M'}${x(i).toFixed(1)} ${y(b[kind]).toFixed(1)}`).join(' ')}"/>${bins.map((b,i)=>`<circle cx="${x(i).toFixed(1)}" cy="${y(b[kind]).toFixed(1)}" r="4"><title>${esc(b.label)}: ${b[kind]} ${kind==='complete'?'completed':kind==='active'?'active':'leads'}</title></circle>`).join('')}</g>`).join('');
  const labels=bins.map((b,i)=>`<text class="trend-axis-label" x="${x(i).toFixed(1)}" y="275" text-anchor="middle">${esc(b.label)}</text>`).join('');
  const details=bins.map(b=>`${b.label}: ${b.complete} completed, ${b.active} active, ${b.lead} leads`).join('; ');
  return `<div class="trend-card"><div class="trend-card-head"><div><h3>${esc(option.name)} order activity</h3><p>${esc(option.period)} ending ${esc(anchor.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}))}</p></div><strong>${total} <small>projects in view</small></strong></div>${total?`<div class="trend-chart-scroll"><svg class="trend-line-chart" viewBox="0 0 940 300" role="img" aria-labelledby="trend-chart-title trend-chart-desc"><title id="trend-chart-title">${esc(option.name)} order trends</title><desc id="trend-chart-desc">${esc(details)}</desc>${grid}${lines}${labels}</svg></div>`:'<div class="trend-empty">No orders in this view. Try another range or adjust the report dates.</div>'}<details class="trend-data"><summary>View exact counts</summary><div class="trend-data-scroll"><table><thead><tr><th>Period</th><th>Completed</th><th>Active</th><th>Leads</th></tr></thead><tbody>${bins.map(b=>`<tr><td>${esc(b.label)}</td><td>${b.complete}</td><td>${b.active}</td><td>${b.lead}</td></tr>`).join('')}</tbody></table></div></details></div>`;
}
function reportTrendContent(r){
  const key=reportTrendOptions[state.reportTrendRange]?state.reportTrendRange:'month',option=reportTrendOptions[key],anchor=r.period.end?new Date(r.period.end+'T12:00:00'):new Date();
  return reportTrendChart(option,reportTrendBins(r.orders,key,option.count,r.period.end),anchor);
}
function reportTrendDashboard(r){
  const key=reportTrendOptions[state.reportTrendRange]?state.reportTrendRange:'month';
  return `<section class="panel report-trends"><div class="panel-header trend-header"><div><div class="eyebrow">ORDER TRENDS</div><h2>Order volume over time</h2><p class="field-hint">Orders are grouped by creation date and current status. The report date filter below applies here too. Lead quotes are not booked revenue.</p></div><div class="trend-legend"><span><i class="complete"></i>Completed</span><span><i class="active"></i>Active / unfinished</span><span><i class="lead"></i>Lead / pipeline</span></div></div><div class="trend-controls" role="group" aria-label="Order trend time range">${Object.entries(reportTrendOptions).map(([value,choice])=>`<button type="button" data-action="report-trend-range" data-value="${value}" aria-pressed="${value===key}" class="${value===key?'active':''}">${choice.name}</button>`).join('')}</div><div id="report-trend-chart">${reportTrendContent(r)}</div></section>`;
}
async function loadReports(filters={}){
  if(!owner())throw new Error('Owner access required.');
  const params=new URLSearchParams();if(filters.start)params.set('start',filters.start);if(filters.end)params.set('end',filters.end);
  const query=params.toString(),r=await api('/api/admin/reports'+(query?'?'+query:'')),t=r.totals,max=Math.max(1,...r.services.map(s=>s.revenue_cents));state.reportData=r;
  staffShell(`<div class="page-heading"><div><div class="eyebrow mb" style="margin-bottom:8px">OWNER FINANCIALS</div><h1>Revenue, services and profit.</h1><p>Booked revenue requires an accepted quote or a verified payment. Costs and profit use the saved quote cost estimates.</p></div><a class="btn primary" href="/api/admin/reports.csv${query?'?'+query:''}">${icon('file','icon-sm')} Export CSV</a></div>${reportTrendDashboard(r)}<form data-form="report-filter" class="panel report-filters"><div class="fields"><label class="field"><span>From</span><input name="start" type="date" value="${esc(r.period.start)}"></label><label class="field"><span>Through</span><input name="end" type="date" value="${esc(r.period.end)}"></label></div><button class="btn light">Run report</button></form><div class="kpis report-kpis"><section class="kpi"><div class="eyebrow">BOOKED REVENUE</div><div class="metric">${money(t.revenue_cents)}</div><small class="muted">${t.booked_order_count} booked orders</small></section><section class="kpi"><div class="eyebrow">COLLECTED</div><div class="metric">${money(t.collected_cents)}</div><small class="muted">Verified payments</small></section><section class="kpi"><div class="eyebrow">EST. GROSS PROFIT</div><div class="metric">${money(t.profit_cents)}</div><small class="muted">${num(t.margin_percent)}% estimated margin</small></section><section class="kpi last"><div class="eyebrow">OUTSTANDING</div><div class="metric">${money(t.outstanding_cents)}</div><small class="muted">On booked orders</small></section></div><div class="report-grid"><section class="panel"><div class="panel-header"><div><h2>Service breakdown</h2><p class="field-hint">Booked sales by product or service.</p></div></div>${r.services.length?`<div class="service-bars">${r.services.map(s=>`<div class="service-row"><div class="row between"><strong>${esc(publicProductName({name:s.name}))}</strong><span class="money">${money(s.revenue_cents)}</span></div><div class="report-bar"><span style="width:${Math.max(2,s.revenue_cents/max*100)}%"></span></div><div class="row between tiny muted"><span>${s.orders} orders / ${num(s.quantity)} units</span><span>${money(s.profit_cents)} profit / ${num(s.margin_percent)}%</span></div></div>`).join('')}</div>`:'<div class="empty">No booked orders in this period.</div>'}</section><section class="panel"><h2>Accounting snapshot</h2><div class="total-summary mt"><div class="line-total"><span>All incoming quote value</span><strong>${money(t.quoted_revenue_cents)}</strong></div><div class="line-total"><span>Booked product revenue</span><strong>${money(t.revenue_cents)}</strong></div><div class="line-total"><span>Estimated direct cost</span><strong>${money(t.cost_cents)}</strong></div><div class="line-total grand"><span>Estimated gross profit</span><span>${money(t.profit_cents)}</span></div><div class="line-total"><span>Sales tax on orders</span><strong>${money(t.tax_cents)}</strong></div></div><p class="field-hint mt">This is an operating report, not a tax return or full general ledger. Add final job costs to each order for the most useful profit estimate.</p></section></div><section class="panel table-wrap mt"><table><thead><tr><th>Order</th><th>Date / Customer</th><th>Status</th><th class="right">Revenue</th><th class="right">Est. profit</th><th class="right">Collected</th></tr></thead><tbody>${r.orders.map(o=>`<tr><td><a class="link" href="/staff#job/${Number(String(o.number).replace(/\\D/g,''))}">${esc(o.number)}</a><div class="sub">${esc(o.title)}</div></td><td>${esc(date(o.created_at))}<div class="sub">${esc(o.customer)}</div></td><td>${badge(o.stage==='complete'?'Completed':o.booked?'Active / unfinished':'Lead / pipeline',o.stage==='complete'?'green':o.booked?'blue':'orange')}</td><td class="right money">${money(o.revenue_cents)}</td><td class="right money">${money(o.profit_cents)}</td><td class="right money">${money(o.paid_cents)}</td></tr>`).join('')||'<tr><td colspan="6">No orders in this period.</td></tr>'}</tbody></table></section>`,'reports','Revenue & reports');
}
function jobCard(j){return `<a class="job-card" href="/staff#job/${j.id}"><div class="row between"><span class="eyebrow" style="font-size:9px;letter-spacing:.8px">${esc(j.number)}</span>${j.priority==='rush'?badge('RUSH','orange'):''}</div><h3>${esc(j.title)}</h3><p class="customer">${esc(j.customer_name)}</p><div class="amount money">${money(j.totals.total_cents)} <span class="muted tiny" style="font-weight:400">${j.published?'quoted':'draft'}</span></div><div class="row between tiny muted mb" style="margin-bottom:6px"><span>Production checklist</span><span>${j.tasks_done}/${j.task_count}</span></div><div class="progress"><span style="width:${j.task_count?j.tasks_done/j.task_count*100:0}%"></span></div><div class="card-bottom"><span>${j.due_date?'Due '+esc(j.due_date):'No due date yet'}</span><span class="avatar mini-avatar" title="${esc(j.assignee||'Unassigned')}">${esc(initials(j.assignee))}</span></div></a>`;}
function renderBoard(){
  const filter=($('#job-search')?.value||'').toLowerCase();
  const jobs=state.jobs.filter(j=>(j.title+' '+j.customer_name+' '+j.number).toLowerCase().includes(filter));
  const node=$('#job-board');if(!node)return;
  if(state.boardMode==='list'){
    node.innerHTML=`<section class="panel table-wrap"><table><thead><tr><th>Job / Customer</th><th>Stage</th><th>Owner</th><th>Progress</th><th class="right">Quoted total</th></tr></thead><tbody>${jobs.map(j=>`<tr><td><a class="link" href="/staff#job/${j.id}">${esc(j.number)} / ${esc(j.title)}</a><div class="sub">${esc(j.customer_name)}</div></td><td>${badge(stageLabels[j.stage],j.stage==='ready'||j.stage==='complete'?'green':'')}</td><td>${esc(j.assignee||'Unassigned')}</td><td>${j.tasks_done}/${j.task_count} tasks</td><td class="right money">${money(j.totals.total_cents)}</td></tr>`).join('')||'<tr><td colspan="5">No matching jobs.</td></tr>'}</tbody></table></section>`;
  }else node.innerHTML=`<div class="board">${Object.entries(stageLabels).filter(([k])=>k!=='archived').map(([stage,label])=>`<section class="board-column"><div class="board-title"><span>${label}</span><span class="board-count">${jobs.filter(j=>j.stage===stage).length}</span></div>${jobs.filter(j=>j.stage===stage).map(jobCard).join('')||'<div class="column-empty">No jobs in this stage</div>'}</section>`).join('')}</div>`;
}
async function loadJob(id){
  const [job,users,workflows]=await Promise.all([api('/api/staff/jobs/'+id),api('/api/staff/users'),api('/api/staff/workflows')]);
  state.job=job;state.users=users.users;state.workflows=workflows.workflows;renderJob();
}
function readiness(job){
  const accepted=job.accepted_version===job.quote_version;
  const approved=job.proofs[0]?.status==='approved';
  const waived=job.proofs[0]?.status==='approval_waived';
  const funded=job.totals.deposit_remaining_cents===0;
  return `<div class="job-status-grid noprint">${[[accepted,'Current quote',accepted?'Accepted by '+job.accepted_name:job.published?'Waiting for customer acceptance':'Draft - review before publishing'],[approved||waived,'Latest proof',approved?'Version '+job.proofs[0].version+' approved':job.proofs.length?'Version '+job.proofs[0].version+' / '+titleCase(job.proofs[0].status):'No proof package yet'],[funded,(job.checkout||job.totals.prepayment_required)?'Payment':'Required deposit',(job.checkout||job.totals.prepayment_required)?(funded?'Paid in full':money(job.totals.balance_cents)+' remaining'):(funded?'Verified / no deposit outstanding':money(job.totals.deposit_remaining_cents)+' awaiting verification')]].map(([ok,t,sub])=>`<section class="status-check ${ok?'good':''}"><div class="check-icon">${icon(ok?'check':'clock','icon-sm')}</div><div><h4>${t}</h4><p>${esc(sub)}</p></div></section>`).join('')}</div>`;
}
function totalsSummary(job,includePaid=true){
  const t=job.totals,q=job.quote;
  const adjustment=t.merchandise_cents+(t.rewards_discount_cents||0)-q.subtotal_cents-job.extra_price_cents;
  return `<div class="total-summary"><div class="line-total"><span class="muted">Product subtotal</span><strong>${money(q.subtotal_cents)}</strong></div>${job.extra_price_cents?`<div class="line-total"><span class="muted">Additional services</span><strong>${money(job.extra_price_cents)}</strong></div>`:''}${t.rewards_discount_cents?`<div class="line-total"><span class="muted">Credits & points</span><strong>−${money(t.rewards_discount_cents)}</strong></div>`:''}${adjustment?`<div class="line-total"><span class="muted">Agreed-price adjustment</span><strong>${money(adjustment)}</strong></div>`:''}<div class="line-total"><span class="muted">Delivery / shipping</span><strong>${money(t.shipping_cents)}</strong></div><div class="line-total"><span class="muted">Sales tax</span><strong>${money(t.tax_cents)}</strong></div><div class="line-total grand"><span>Total</span><span>${money(t.total_cents)}</span></div>${includePaid?`<div class="line-total"><span class="muted">Verified payments</span><strong>${money(t.paid_cents)}</strong></div><div class="line-total"><span class="muted">Balance remaining</span><strong>${money(t.balance_cents)}</strong></div><div class="divider"></div><div class="line-total"><span class="muted">${(job.checkout||t.prepayment_required)?(t.balance_cents===0?'Paid in full':'Payment required (100%)'):`Required deposit (${num(t.effective_deposit_percent??job.deposit_percent)}%)`}</span><strong>${money(job.checkout?(t.balance_cents===0?t.paid_cents:t.total_cents):t.deposit_cents)}</strong></div>`:''}</div>`;
}
function quoteTable(job){return `<div class="table-wrap"><table><thead><tr><th>Product / Service</th><th>Size (in)</th><th>Qty</th><th>Net sq ft</th><th class="right">Price</th></tr></thead><tbody>${job.quote.lines.map((line,index)=>{const sized=line.width!==''&&line.height!==''&&line.width!=null&&line.height!=null;return `<tr><td><strong>${esc(line.name)}</strong>${line.description?'<div class="sub">'+esc(line.description)+'</div>':''}${(job.panel_photos||[]).filter(p=>p.line_index===index).map(p=>`<img src="/api/quote-photos/${p.id}" alt="Panel reference photo" style="display:block;max-width:190px;height:120px;object-fit:contain;margin-top:10px"><div class="sub">Panel reference photo</div>`).join('')}${line.manual_quote_line?'<div class="sub">Custom quote line</div>':line.review_required?'<div class="sub">Custom scope / reviewed by shop</div>':''}</td><td style="white-space:nowrap">${sized?esc(line.width)+' x '+esc(line.height):'—'}</td><td>${num(line.quantity)}${line.unit?' '+esc(line.unit):''}</td><td>${sized?num(line.net_sqft):'—'}</td><td class="right money">${money(line.sell_cents)}</td></tr>`}).join('')}${job.quote.minimum_order_adjustment_cents?`<tr><td colspan="4"><strong>Shop minimum order adjustment</strong></td><td class="right money">${money(job.quote.minimum_order_adjustment_cents)}</td></tr>`:''}</tbody></table></div>`;}
function renderJob(){
  const j=state.job;
  let content='';
  if(state.jobTab==='overview')content=jobOverview(j);
  else if(state.jobTab==='production')content=jobProduction(j);
  else if(state.jobTab==='proofs')content=jobProofs(j);
  else if(state.jobTab==='payments')content=jobPayments(j);
  else content=jobActivity(j);
  if(state.catalog?.entitlements?.mobile_app!==false)content=`<div class="row mb"><a class="link tiny" href="/staff#surveys?job_id=${j.id}">${icon('image','icon-sm')} View saved site surveys & photos</a></div>`+content;
  staffShell(`<a href="/staff#dashboard" class="tiny muted">&larr; Back to job board</a><div class="page-heading mt"><div><div class="row mb" style="margin-bottom:9px"><span class="eyebrow">${esc(j.number)}</span>${badge(stageLabels[j.stage],j.stage==='ready'||j.stage==='complete'?'green':'blue')}${j.priority==='rush'?badge('RUSH','orange'):''}</div><h1>${esc(j.title)}</h1><p>${esc(j.customer_name)} &nbsp; / &nbsp; ${esc(j.customer_email)}</p></div><div class="row wrap">${!j.assignee_id?'<button class="btn light" data-action="claim-job">'+icon('users','icon-sm')+' Claim job</button>':'<span class="tiny muted">Owner: '+esc(j.assignee)+'</span>'}<button class="btn primary" data-action="share-job">${icon('link','icon-sm')} Client portal link</button>${owner()?'<button class="btn danger" data-action="cancel-job">Cancel / remove from queue</button>':''}</div></div>${readiness(j)}<nav class="tabs">${[['overview','Quote & scope'],['production','Production tasks'],['proofs','Artwork & proofs'],['payments','Payments'],['activity','Activity']].map(([id,label])=>`<button class="tab ${state.jobTab===id?'active':''}" data-action="job-tab" data-value="${id}">${label}</button>`).join('')}</nav>${content}`,'dashboard',j.number);
}
async function completeSiteSurveyModal(){
  const jobId=state.job.id,review=await api(`/api/staff/jobs/${jobId}/site-survey/review`);
  showModal('Review & complete site survey',`<form data-form="complete-site-survey" class="stack" data-job-id="${jobId}" data-quote-version="${review.quote_version}"><p class="notice info">Review the saved field measurements against the current order. Save any phone drafts to the shop first. If dimensions changed, revise the quote and proof before printing.</p><h3>Current order · Quote version ${review.quote_version}</h3>${quoteTable({quote:review.quote})}${surveyReviewFields(review.surveys)}<label class="field"><span>Verified measurements / survey notes</span><textarea name="note" required maxlength="2000"></textarea></label>${checkbox('confirm','The site survey is complete and measurements have been checked against the order.')}${formFooter('Save completed survey')}</form>`,true);
}
function jobOverview(j){return `${j.rewards_redemption?.status==='reserved'?`<section class="panel mb"><h3>Applied credits & points · ${money(j.rewards_redemption.discount_cents)}</h3><p class="field-hint mt-sm">Return these unused balances before changing the price or cancelling the order. Any open payment checkout is expired first.</p><button class="btn light mt-sm" data-action="owner-release-rewards">Return unused client balance</button></section>`:''}${j.site_survey?.status==='requested'?`<section class="panel mb"><h3>Site survey requested · printing on hold</h3><p class="field-hint mt-sm">Confirm the additional survey fee with the client. After measuring, update any changed dimensions and obtain approval of the revised scope and proof.</p>${owner()?'<button class="btn light mt-sm" data-action="complete-site-survey">Record completed survey</button>':''}</section>`:''}<div class="job-columns"><section class="panel"><div class="panel-header"><div><div class="eyebrow">QUOTE VERSION ${j.quote_version}</div><h2 class="mt-sm">${j.published?'Customer quote':'Draft estimate'}</h2></div><div class="row"><button class="btn light small" data-action="print">${icon('print','icon-sm')} Print quote</button>${owner()&&!j.checkout?'<button class="btn light small" data-action="edit-quote">'+icon('edit','icon-sm')+' Final charges</button>':''}${owner()&&j.checkout?.status==='awaiting_payment'&&j.totals.paid_cents===0&&j.quote.lines.length===1&&!j.archived&&!j.production_started?'<button class="btn light small" data-action="online-price-correction">Correct unpaid price</button>':''}</div></div>${!j.charges_verified?(j.checkout?'<div class="notice info mb">Online order: tax and payment are confirmed at checkout. Unpaid price corrections are available to the owner; scope changes need a separate change order.</div>':'<div class="notice mb">Tax and delivery have not been verified. Check supplier costs, sheet yield, labor, removal and access before publishing.</div>'):''}${quoteTable(j)}${j.adjustment_note?'<div class="divider"></div><p class="tiny prewrap"><strong>Services / agreed price:</strong> '+esc(j.adjustment_note)+'</p>':''}<div style="max-width:345px;margin:24px 0 0 auto">${totalsSummary(j,false)}</div><div class="divider"></div><div class="eyebrow mb" style="margin-bottom:8px">INTERNAL JOB NOTES</div><p class="muted prewrap" style="font-size:12px">${esc(j.notes||'No additional scope notes.')}</p>${owner()&&!j.published?'<button class="btn primary mt noprint" data-action="publish-quote">Publish reviewed quote '+icon('arrow','icon-sm')+'</button>':''}${j.accepted_version===j.quote_version?'<div class="notice good mt">Accepted by '+esc(j.accepted_name)+' on '+date(j.accepted_at)+'.</div>':''}</section><div class="stack">${owner()?`<section class="panel noprint"><div class="eyebrow">INTERNAL ESTIMATE</div><h3 class="mt-sm">Profit guardrail</h3><div class="line-total mt"><span class="muted">Estimated cost + buffer</span><strong>${money(j.totals.cost_cents)}</strong></div><div class="line-total"><span class="muted">Estimated contribution</span><strong>${money(j.totals.profit_cents)}</strong></div><div class="row between mt-sm"><span class="muted tiny">After configured cost buffer</span>${badge(j.totals.margin_percent.toFixed(1)+'%',j.totals.margin_percent>=Number(j.quote.settings_snapshot.target_margin_percent)?'green':'orange')}</div><div class="divider"></div><div class="eyebrow">PRICE AT SAVED TARGET MARGIN</div><div class="metric mt-sm">${money(j.totals.suggested_pretax_cents)}</div><p class="field-hint mt-sm">Before tax. Estimated costs are not actual costs. Include unpriced labor, full-sheet purchases, equipment and delivery in Final charges.</p></section>`:''}<section class="panel noprint"><h3>Schedule & ownership</h3><div class="line-total mt"><span class="muted">Job owner</span><strong>${esc(j.assignee||'Unassigned')}</strong></div><div class="line-total"><span class="muted">Due</span><strong>${esc(j.due_date||'Not scheduled')}</strong></div><div class="line-total"><span class="muted">Priority</span><strong>${titleCase(j.priority)}</strong></div>${owner()?'<button class="btn light wide mt" data-action="schedule-job">Edit schedule</button>':''}</section></div></div>`;}
function taskHtml(t,jobLink=false){
  const mine=!t.assignee_id||t.assignee_id===state.user.id||owner();
  const active=t.status==='in_progress';
  return `<div class="task ${t.status==='done'?'done':''}"><div class="task-number">${t.status==='done'?icon('check','icon-sm'):t.position}</div><div class="grow">${jobLink?`<a href="/staff#job/${t.job_id}" class="eyebrow" style="font-size:9px">${esc(t.number)} / ${esc(t.job_title)}</a>`:''}<div class="task-title">${esc(t.title)}</div><div class="task-meta">${esc(t.department)} &nbsp; / &nbsp; ${esc(t.assignee||'Unassigned')} ${t.tracked_minutes!==undefined?' &nbsp; / &nbsp; '+num(t.tracked_minutes)+' min tracked':''}</div>${t.blocked_reason&&t.status!=='done'?'<div class="task-warning">'+icon('lock','icon-sm')+esc(t.blocked_reason)+'</div>':''}${t.note?'<p class="tiny prewrap mt-sm muted">'+esc(t.note)+'</p>':''}</div><div class="task-actions">${badge(titleCase(t.status),t.status==='done'?'green':active?'blue':t.status==='blocked'?'red':'')}${t.status!=='done'?`${!t.assignee_id?`<button class="btn light small" data-action="task" data-id="${t.id}" data-value="claim">Claim</button>`:''}${active?`<button class="btn light small" data-action="task" data-id="${t.id}" data-value="pause" ${mine?'':'disabled'}>Pause</button><button class="btn green small" data-action="task" data-id="${t.id}" data-value="complete" ${mine&&!t.blocked_reason?'':'disabled'}>Complete</button>`:`<button class="btn small" data-action="task" data-id="${t.id}" data-value="start" ${mine&&!t.blocked_reason?'':'disabled'}>${t.started_at?'Resume':'Start'}</button>`}<button class="btn light small" data-action="block-task" data-id="${t.id}" ${mine?'':'disabled'}>Block</button>${t.assignee_id&&mine&&!active?`<button class="btn ghost small" data-action="task" data-id="${t.id}" data-value="release">Release</button>`:''}`:''}</div></div>`;
}
function jobProduction(j){return `<section class="panel"><div class="panel-header"><div><h2>Production checklist</h2><p class="muted tiny mt-sm">${j.tasks_done} of ${j.task_count} complete. Starting a task also starts its time log.</p></div>${owner()?'<button class="btn light small" data-action="add-task">'+icon('plus','icon-sm')+' Add task</button>':''}</div><div class="notice info mb">Production tasks check prerequisites, the accepted quote, latest proof approval and verified deposit. Delivery also checks the remaining balance.</div>${j.tasks.map(t=>taskHtml(t)).join('')}</section>`;}
function assetList(assets){return assets.length?assets.map(a=>`<a class="file-row" href="/api/assets/${a.id}" target="_blank" rel="noopener">${icon(a.mime==='image/png'?'image':'file')}<div class="grow"><strong>${esc(a.filename)}</strong><div class="muted tiny">${titleCase(a.kind)} / ${num(a.size/1024)} KB / ${date(a.created_at)}</div></div>${icon('arrow','icon-sm')}</a>`).join(''):'<div class="empty">No files uploaded yet.</div>';}
function proofCard(proof,customer=false,terms=null){
  if(!proof)return '<div class="empty">'+icon('image')+'<strong>No proof package yet</strong><p>The designer will publish a complete proof for review.</p></div>';
  const decision=proof.decisions.at(-1);
  return `<div class="row between mb"><div><div class="eyebrow">PROOF PACKAGE / VERSION ${proof.version}</div><h3 class="mt-sm">${esc(proof.label)}</h3></div>${badge(titleCase(proof.status),['approved','approval_waived'].includes(proof.status)?'green':proof.status==='changes_requested'?'red':'orange')}</div>${proof.mime==='image/png'?`<a href="/api/assets/${proof.asset_id}" target="_blank" rel="noopener"><img class="proof-preview" src="/api/assets/${proof.asset_id}" alt="${esc(proof.label)} - proof version ${proof.version}"></a>`:`<div class="empty">${icon('file')}<strong>PDF proof package</strong><p>Download and review every page before approving.</p><a class="btn light" href="/api/assets/${proof.asset_id}" target="_blank" rel="noopener">Download proof PDF</a></div>`}<div class="row between mt wrap"><a class="link tiny" href="/api/assets/${proof.asset_id}" target="_blank" rel="noopener">Open exact proof file ${icon('arrow','icon-sm')}</a><small class="muted">${date(proof.created_at)}</small></div>${proof.note?'<p class="muted tiny prewrap mt-sm">'+esc(proof.note)+'</p>':''}${decision?`<div class="notice ${decision.action==='approve'?'good':''} mt"><strong>${decision.action==='approve'?(proof.terms_acceptance?'Artwork & terms approved':decision.method==='owner_recorded_email'?'Email approval recorded':'Approved'):proof.status==='approval_waived'?'Earlier change request':'Changes requested'} by ${esc(decision.signer_name)}</strong> / ${date(decision.created_at)}${decision.comment?'<br>'+esc(decision.comment):''}</div>`:''}${proof.terms_acceptance?'<div class="mt">'+termsDetails(proof.terms_acceptance.terms,'Terms accepted with this artwork · '+proof.terms_acceptance.version)+'</div>':proof.status==='pending'&&terms?'<section class="approval-agreement mt"><h3>Terms for this artwork proof</h3><p class="field-hint">Verify all artwork and measurements. A site survey costs extra. Approved artwork is final; changes after printing require a new paid order.</p>'+termsDetails(terms)+'</section>':''}<details class="proof-history mt"><summary>Proof details & file fingerprint</summary><p class="tiny prewrap muted">SHA-256: ${esc(proof.sha256)}<br>Approval is linked to this exact version and file, not just the job name.</p><div class="table-wrap mt-sm"><table><thead><tr><th>Item</th><th>Dimensions</th><th>Qty</th></tr></thead><tbody>${proof.specs.map(s=>`<tr><td>${esc(s.description||s.name)}</td><td>${esc(s.width)}" x ${esc(s.height)}"</td><td>${s.quantity}</td></tr>`).join('')}</tbody></table></div></details>${customer&&proof.status==='pending'?'<div class="row mt wrap"><button class="btn primary" data-action="approve-proof">Review artwork & terms</button><button class="btn light" data-action="request-changes">Request changes</button></div>':''}`;
}
function proofHistory(proofs){return proofs.length>1?`<section class="panel mt"><h3>Previous versions</h3>${proofs.slice(1).map(p=>`<details class="proof-history"><summary>Version ${p.version} / ${esc(p.label)} / ${titleCase(p.status)} - read only</summary>${proofCard(p)}</details>`).join('')}</section>`:'';}
function waiverButton(j){
  const proof=j.proofs[0];
  if(!owner() || j.archived || j.production_started || !j.published || j.accepted_version!==j.quote_version ||
     !proof || !['pending','changes_requested'].includes(proof.status))return '';
  return '<button class="btn light wide mt" data-action="waive-proof">Waive customer artwork approval</button>';
}
function jobProofs(j){const pending=j.proofs[0]?.status==='pending'?j.proofs[0]:null,drafts=j.assets.filter(a=>a.kind==='layout'&&a.mime==='application/pdf'&&a.filename.includes('-usdot-proof-DRAFT.pdf'));return `<div class="job-columns"><div><section class="panel">${proofCard(j.proofs[0],false,j.job_terms)}${waiverButton(j)}${pending?`<button class="btn primary wide mt" data-action="send-proof" data-id="${pending.id}">${icon('mail','icon-sm')} Send proof for approval</button><p class="field-hint mt-sm">Sends or re-sends the private link to review this proof and accept the artwork, sizing and production terms together.</p>${owner()?`<button class="btn light wide mt-sm" data-action="email-proof-approval" data-id="${pending.id}">Record approval received by email</button>`:''}`:''}</section>${proofHistory(j.proofs)}</div><div class="stack">${drafts.length?`<section class="panel"><h3>Generated USDOT PDF drafts</h3><p class="field-hint mt-sm">Review the layout and every job item before publishing a complete customer proof. These drafts have not been sent for approval.</p>${assetList(drafts)}</section>`:''}<section class="panel"><h3>Design & proof tools</h3><p class="field-hint mt-sm">Upload a complete proof package or generate a dimensioned panel layout using the job measurements and uploaded images.</p><button class="btn primary wide mt" data-action="upload-proof">${icon('image','icon-sm')} Upload complete proof</button>${state.catalog?.entitlements?.product_generators===false?'<p class="field-hint mt-sm">Panel generators require Business.</p>':`<button class="btn light wide mt-sm" data-action="layout">${icon('grid','icon-sm')} Generate panel layout</button>`}<p class="field-hint mt-sm">Generated layouts can be published as approval-ready proofs. They remain visual previews, not RIP-ready files or automatic vehicle/photo mockups.</p></section><section class="panel"><div class="panel-header"><h3>Artwork & references</h3><button class="btn light small" data-action="upload-artwork">${icon('plus','icon-sm')} Add</button></div>${assetList(j.assets.filter(a=>a.kind!=='proof'&&!drafts.some(d=>d.id===a.id)))}</section></div></div>`;}
function paymentTable(j,customer=false){return j.payments.length?`<div class="table-wrap"><table><thead><tr><th>Transaction reference</th><th>Date</th><th class="right">Amount</th><th>Status</th></tr></thead><tbody>${j.payments.map(p=>`<tr><td>${esc(p.reference)}${p.note&&!customer?'<div class="sub">'+esc(p.note)+'</div>':''}</td><td>${date(p.created_at)}</td><td class="right money">${money(p.amount_cents)}</td><td>${badge(p.disputed?'Under review':p.refunded_cents?'Refund '+money(p.refunded_cents):p.voided_at?'Voided':'Verified',p.disputed||p.voided_at?'red':'green')}${owner()&&!customer&&!p.voided_at&&p.source!=='stripe'?`<button class="btn ghost small" data-action="void-payment" data-id="${p.id}">Correct</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">No payments have been verified yet.</div>';}
function jobPayments(j){if(j.checkout)return `<div class="job-columns"><section class="panel"><h2 class="mb">Online payment</h2><div class="notice info mb">Stripe confirms these receipts automatically. Use the Stripe Dashboard for refunds; never also record the same receipt in QuickBooks mode here. Accounting synchronization is not connected.</div>${paymentTable(j)}<p class="field-hint mt">Payment status: ${esc(titleCase(j.checkout.status))}. ${esc(j.checkout.fulfillment)}.</p></section><section class="panel">${totalsSummary(j)}</section></div>`;return `<div class="job-columns"><section class="panel"><div class="panel-header"><div><div class="eyebrow">QUICKBOOKS LINK MODE</div><h2 class="mt-sm">Payments & verification</h2></div>${owner()?'<button class="btn primary small" data-action="verify-payment">Record verified payment</button>':''}</div><div class="notice info mb">QuickBooks handles payment collection. This custom-job mode does not create QuickBooks invoices or automatically sync their payment status. An admin must verify each transaction in QuickBooks and record its reference here.</div>${paymentTable(j)}<div class="divider"></div><div class="panel-header"><h3>Customer payment destination</h3>${owner()?'<button class="btn light small" data-action="payment-link">'+icon('link','icon-sm')+' '+(j.payment_url?'Replace link':'Add QuickBooks link')+'</button>':''}</div>${j.payment_url?`<div class="row between wrap"><div><strong style="font-size:12px">${esc(j.invoice_reference)}</strong><p class="muted tiny">${j.payment_kind==='invoice'?'Invoice-specific online payment page':'Standalone payment link'}</p></div><a class="btn light" href="${esc(j.payment_url)}" target="_blank" rel="noopener noreferrer">Open in QuickBooks ${icon('arrow','icon-sm')}</a></div>`:'<p class="muted tiny">No QuickBooks payment link has been attached.</p>'}<p class="field-hint mt">Prefer the online payment link for the actual invoice. Standalone QuickBooks payment links have different bookkeeping behavior and are not a substitute for an existing invoice payment.</p></section><section class="panel"><h3 class="mb">Job balance</h3>${totalsSummary(j)}${j.checkout?(j.totals.balance_cents?'<div class="notice mt">Payment remaining: '+money(j.totals.balance_cents)+'</div>':'<div class="notice good mt">Online payment verified / paid in full.</div>'):(j.totals.deposit_remaining_cents?'<div class="notice mt">Deposit outstanding: '+money(j.totals.deposit_remaining_cents)+'</div>':'<div class="notice good mt">Required deposit verified.</div>')}</section></div>`;}
function eventSummary(e){
  const d=e.details||{};
  if(d.message||d.comment||d.note)return d.message||d.comment||d.note;
  if(d.filename)return 'File: '+d.filename;
  if(d.proof_version)return 'Proof version '+d.proof_version+' / decision saved to the exact file.';
  if(d.version)return 'Version '+d.version+(d.total_cents!==undefined?' / '+money(d.total_cents):'');
  if(d.workflow)return 'Workflow: '+d.workflow;
  if(d.amount_cents!==undefined)return money(d.amount_cents)+(d.reference?' / Reference: '+d.reference:'');
  if(d.reference)return 'Reference: '+d.reference+(d.verified===false?' / awaiting shop verification':'');
  if(d.requested_date)return (d.kind?d.kind+' / ':'')+'Requested '+d.requested_date+(d.window?' / '+d.window:'');
  if(d.due_date)return 'Due: '+d.due_date;
  return 'Saved to the job record.';
}
function eventsView(events){return events.length?events.map(e=>`<div class="audit-event"><h4>${esc(titleCase(e.action.replaceAll('.',' ')))}</h4><p>${esc(e.actor)} / ${date(e.created_at)}</p><p class="prewrap mt-sm">${esc(eventSummary(e))}</p></div>`).join(''):'<p class="muted tiny">No activity yet.</p>';}

function jobActivity(j){return `${owner()&&j.email_inquiries?.length?'<section class="panel mb"><h3>Email correspondence</h3>'+j.email_inquiries.map(i=>'<a class="btn light mt-sm" href="/staff#email-inquiry/'+i.id+'">INQ-'+i.id+' · '+esc(i.title)+'</a>').join('')+'</section>':''}<div class="job-columns"><section class="panel"><h2 class="mb">Job activity</h2>${eventsView(j.events)}</section><section class="panel"><h3 class="mb">Add an update</h3><form data-form="staff-message" class="stack"><label class="field"><span>Message / note</span><textarea name="message" required maxlength="3000"></textarea></label>${checkbox('public','Share this message in the customer portal')}<div class="form-error"></div><button class="btn primary">Save update</button></form><p class="field-hint mt-sm">Customer-visible updates are saved in the portal and emailed to the customer when email delivery is available.</p></section></div>`;}
async function loadQueue(){
  const response=await api('/api/staff/task-queue');state.tasks=response.tasks;
  staffShell(`<div class="page-heading"><div><div class="eyebrow mb" style="margin-bottom:8px">SHOP FLOOR</div><h1>Your next task, clearly.</h1><p>Pick up available work, start the timer, and move the job forward.</p></div></div><div class="filter-row"><div class="segmented">${[['available','Available'],['mine','Assigned to me'],['all','All open tasks']].map(([id,label])=>`<button data-action="queue-filter" data-value="${id}" class="${state.queueFilter===id?'active':''}">${label}</button>`).join('')}</div><p class="muted tiny">First 300 open tasks across active jobs</p></div><section class="panel" id="task-list"></section>`,'tasks','Task queue');renderQueue();
}
function renderQueue(){const tasks=state.tasks.filter(t=>state.queueFilter==='mine'?t.assignee_id===state.user.id:state.queueFilter==='available'?!t.assignee_id&&!t.blocked_reason:true);$('#task-list').innerHTML=tasks.map(t=>taskHtml(t,true)).join('')||'<div class="empty">No tasks in this view. Check All open tasks for prerequisites or blocked work.</div>';}
async function ensureAdminData(){if(!owner())throw new Error('Owner/admin access required.');const [p,w]=await Promise.all([api('/api/admin/products'),api('/api/staff/workflows')]);state.products=p.products;state.workflows=w.workflows;}
function quoteEditRow(index,pid){const product=state.products.find(p=>p.id===pid)||state.products[0], cfg=product.config;return `<div class="quote-line-edit" data-quote-line><select data-line-product aria-label="Product">${state.products.filter(p=>p.active).map(p=>`<option value="${p.id}" ${p.id===product.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select><input data-line-description placeholder="Location / description" aria-label="Location"><input data-line-width type="number" min="${esc(cfg.min_width||0.1)}" max="10000" step=".01" value="${esc(cfg.default_width)}" placeholder="Width (in)" aria-label="Width inches" required><input data-line-height type="number" min="${esc(cfg.min_height||0.1)}" max="10000" step=".01" value="${esc(cfg.default_height)}" placeholder="Height (in)" aria-label="Height inches" required><input data-line-quantity type="number" min="1" step="1" value="1" aria-label="Quantity" required><button type="button" class="close-btn" data-action="remove-line" aria-label="Remove line">&times;</button></div>`;}
async function newJobView(){await ensureAdminData();staffShell(`<div class="page-heading"><div><div class="eyebrow mb" style="margin-bottom:8px">NEW PROJECT</div><h1>Build a job in minutes.</h1><p>Server-side pricing and a production checklist are created together.</p></div></div><section class="panel"><form data-form="new-job" class="stack"><div class="fields">${input('title','Job name','','text','required maxlength="180"')}${input('customer_name','Customer name','','text','required maxlength="120"')}${input('customer_email','Customer email','','email','required')}${input('phone','Phone','','tel')}${select('workflow_id','Production workflow',state.workflows.map(w=>[w.id,w.name]),state.workflows[0]?.id)}${input('due_date','Requested due date','','date')}</div><label class="field"><span>Customer-visible scope notes</span><textarea name="notes" placeholder="Measurements, materials, finishing, vehicle details, site access and exclusions."></textarea></label><div class="divider"></div><div class="panel-header"><h3>Products & measurements</h3><button type="button" class="btn light small" data-action="add-line">${icon('plus','icon-sm')} Add product line</button></div><p class="field-hint">Columns: product, location, width in inches, height in inches, quantity. Each row is one design / panel type.</p><div id="quote-lines">${quoteEditRow(0)}</div><div class="notice info">A job's rates and dimensions are saved at creation. Final charges lets you add labor, removal, equipment and delivery or enter an agreed price. For mixed products, choose a workflow that covers every operation.</div><div class="form-error"></div><div class="row between"><a class="btn light" href="/staff#dashboard">Cancel</a><button class="btn primary">Create job & calculate quote ${icon('arrow')}</button></div></form></section>`,'dashboard','New job');}

/* Owner-editable catalog, workflows and users */
async function loadProducts(){await ensureAdminData();staffShell(`<div class="page-heading"><div><div class="eyebrow mb" style="margin-bottom:8px">YOUR PRICING ENGINE</div><h1>Products. Rates. Your rules.</h1><p>Change your costs and selling rates without editing code.</p></div><button class="btn primary" data-action="new-product">${icon('plus')} Add product</button></div>${pricingNotice()}<div class="product-list mt">${state.products.map(p=>`<section class="panel product-card"><div class="row between"><span class="product-symbol">${esc(p.name[0])}</span><div class="row">${!p.active?badge('Inactive','red'):badge(p.public?'Public':'Internal only')}${badge(p.config.instant?'Instant estimate':'Review required',p.config.instant?'green':'orange')}</div></div><h3>${esc(p.name)}</h3><p class="muted tiny">${esc(p.category)} / Version ${p.version}</p><div class="rates"><div><span class="eyebrow" style="font-size:9px">SELL / SQ FT</span><strong>${money(Number(p.config.sell_per_sqft)*100)}</strong></div><div class="right"><span class="eyebrow" style="font-size:9px">COST / SQ FT</span><strong>${money(Number(p.config.cost_per_sqft)*100)}</strong></div></div><div class="row between tiny muted"><span>Min line price ${money(Number(p.config.minimum_price)*100)}</span><span>Waste ${num(p.config.waste_percent)}%</span></div><button class="btn light wide mt" data-action="edit-product" data-id="${p.id}">${icon('edit','icon-sm')} Edit product & pricing</button></section>`).join('')}</div><p class="field-hint mt">Pricing uses net rectangular area, setup, graduated quantity bands and a cost-based margin floor. Waste affects internal material cost, not displayed square footage. Existing job snapshots do not reprice when this catalog changes.</p>`,'products','Products & rates');}
async function loadWorkflows(){if(!owner())throw new Error('Owner access required.');const r=await api('/api/staff/workflows');state.workflows=r.workflows;staffShell(`<div class="page-heading"><div><div class="eyebrow mb" style="margin-bottom:8px">REPEATABLE PRODUCTION</div><h1>A process for every product.</h1><p>Customize departments, prerequisites and approval/payment checks.</p></div><button class="btn primary" data-action="new-workflow">${icon('plus')} New workflow</button></div><div class="notice info mb">Workflow edits apply to new jobs only. Existing job checklists keep their original tasks. Production-gated work requires quote + latest proof + deposit; delivery also requires the final balance.</div><div class="product-list">${state.workflows.map(w=>`<section class="panel"><div class="row between"><h3>${esc(w.name)}</h3>${badge('v'+w.version)}</div><div class="workflow-steps mt">${w.steps.map(s=>`<div class="workflow-step"><span>${esc(s.title)}</span>${badge(s.gate,s.gate==='production'?'blue':s.gate==='delivery'?'green':'')}</div>`).join('')}</div><button class="btn light wide mt" data-action="edit-workflow" data-id="${w.id}">Edit workflow</button></section>`).join('')}</div>`,'workflows','Production workflows');}
async function loadTeam(){if(!owner())throw new Error('Owner access required.');const r=await api('/api/staff/users');state.users=r.users;staffShell(`<div class="page-heading"><div><div class="eyebrow mb" style="margin-bottom:8px">THE PEOPLE BEHIND THE PRINT</div><h1>Your shop team.</h1><p>Employees can claim work, upload proofs and run production tasks. Only admins change prices or verify payments.</p></div><button class="btn primary" data-action="new-user">${icon('plus')} Add teammate</button></div><section class="panel table-wrap"><table><thead><tr><th>Team member</th><th>Role</th><th>Status</th><th>Access</th></tr></thead><tbody>${state.users.map(u=>`<tr><td><div class="row"><span class="avatar">${esc(initials(u.name))}</span><div><strong>${esc(u.name)}</strong><div class="sub">${esc(u.email)}</div></div></div></td><td>${badge(u.role==='admin'?'Owner / Admin':'Employee',u.role==='admin'?'blue':'')}</td><td>${badge(u.active?'Active':'Disabled',u.active?'green':'red')}</td><td>${u.id===state.user.id?'<span class="tiny muted">Your account</span>':`<button class="btn light small" data-action="reset-user" data-id="${u.id}">Reset password</button> <button class="btn ${u.active?'danger':'light'} small" data-action="toggle-user" data-id="${u.id}" data-value="${u.active?'false':'true'}">${u.active?'Disable':'Enable'}</button>`}</td></tr>`).join('')}</tbody></table></section>`,'team','Team access');}
async function loadSettings(){if(!owner())throw new Error('Owner access required.');const [s,emailState,wholesaleState]=await Promise.all([api('/api/admin/settings'),api('/api/admin/email-status'),api('/api/admin/wholesale')]);state.shopSettings=s;state.wholesaleAdmin=wholesaleState;staffShell(`<div class="page-heading"><div><div class="eyebrow mb" style="margin-bottom:8px">BUILT AROUND YOUR SHOP</div><h1>Set your defaults once.</h1><p>New quotes use these defaults. Existing jobs keep their saved assumptions.</p></div></div><form data-form="settings"><div class="settings-grid"><section class="panel stack"><h3>Shop identity</h3>${input('shop_name','Shop name',s.shop_name,'text','required')}${input('contact_email','Customer contact email',s.contact_email,'email')}${input('contact_phone','Customer contact phone',s.contact_phone)}<label class="field"><span>Customer calculator note</span><textarea name="quote_note">${esc(s.quote_note)}</textarea></label></section><section class="panel stack"><h3>Cost & pricing defaults</h3><div class="fields">${input('target_margin_percent','Target contribution margin %',s.target_margin_percent,'number','min="0" max="90" step=".1" required')}${input('overhead_percent','Cost buffer %',s.overhead_percent,'number','min="0" max="200" step=".1" required')}${input('labor_cost_per_hour','Labor cost / hour ($)',s.labor_cost_per_hour,'number','min="0" step=".01" required')}${input('labor_sell_per_hour','Labor selling rate / hour ($)',s.labor_sell_per_hour,'number','min="0" step=".01" required')}${input('minimum_order_price','Shop minimum order ($)',s.minimum_order_price??35,'number','min="0" step=".01" required')}${input('deposit_percent','Default deposit % for jobs $1,000 and up',s.deposit_percent,'number','min="0" max="100" step=".1" required')}</div><p class="field-hint">Labor rates apply to the minutes-per-unit allowance in each product. For job-level design, removal, installation, lifts or other services, add cost and selling amounts in Final charges. Do not double count bundled labor.</p>${checkbox('rates_live','I have reviewed my catalog and want to remove the demonstration-rate warning from the calculator.',s.rates_live)}<div class="notice info">Installed wraps can show an instant estimate but always require shop review. Ready-to-print products can use online checkout after payment setup below.</div></section></div><section class="panel stack mt"><div class="row between"><h3>Online checkout</h3>${badge(s.checkout_connection?.configured?(s.checkout_connection.test_mode?'Stripe test account':'Stripe live account'):'Payment account not connected',s.checkout_connection?.configured?'green':'orange')}</div><p class="field-hint">Server secrets configure Stripe hosted checkout. Never put secret keys in a browser field or a public repository. QuickBooks invoice links remain available for custom jobs.</p>${checkbox('checkout_enabled','Enable instant purchase for eligible products',s.checkout_enabled)}<div class="fields"><div class="stack">${checkbox('checkout_pickup_enabled','Allow local pickup',s.checkout_pickup_enabled)}${input('checkout_pickup_address','Actual pickup address',s.checkout_pickup_address)}${input('checkout_pickup_tax_percent','Verified pickup sales tax %',s.checkout_pickup_tax_percent,'number','min="0" max="30" step=".001"')}<p class="field-hint">No tax rate is assumed. Verify the correct rate for your pickup location.</p></div><div class="stack">${checkbox('checkout_shipping_enabled','Allow US flat-rate shipping',s.checkout_shipping_enabled)}${input('checkout_shipping_price','Shipping charge per order ($)',s.checkout_shipping_price,'number','min="0" step=".01"')}<p class="field-hint">Shipping uses Stripe Tax. Configure registrations and product tax settings in Stripe, then verify the shipping charge covers all eligible sizes before enabling.</p></div></div><label class="field"><span>Order confirmation terms</span><textarea name="checkout_terms" required>${esc(s.checkout_terms)}</textarea></label>${checkbox('checkout_tax_reviewed','I have verified tax, shipping, pickup details and checkout terms for my catalog.',s.checkout_tax_reviewed)}<p class="field-hint">Changing these defaults affects future orders only. Submitted online orders keep their price and checkout-policy snapshots.</p></section><div class="form-error"></div><div class="row mt" style="justify-content:flex-end"><button class="btn primary">Save shop settings</button></div></form><section class="panel mt"><h3>Payment integration mode</h3><p class="muted mt-sm" style="font-size:12px">Online standard orders: Stripe-hosted card checkout with signed payment confirmation. Custom jobs: QuickBooks invoice links with owner verification. Automatic QuickBooks invoice creation/sync is not connected. Payment is separate from proof approval.</p></section><section class="panel mt"><div class="row between"><h3>Email notifications</h3><div class="row">${badge(emailState.configured?'Connected':'Not configured',emailState.configured?'green':'red')}<button class="btn light small" data-action="email-test" ${emailState.configured?'':'disabled'}>Send test to me</button></div></div><p class="muted mt-sm" style="font-size:12px">Provider: ${esc(emailState.provider||'Not connected')} / Sent: ${emailState.counts.sent||0} / Failed: ${emailState.counts.failed||0}</p>${emailState.recent?.find(x=>x.status==='failed')?`<div class="notice mt">Latest failure: ${esc(emailState.recent.find(x=>x.status==='failed').error||'Unknown email error')}</div>`:''}<p class="field-hint mt-sm">Order received, proof approval, production and completion messages are logged here. Failed sends are retried when that event is sent again.</p></section><section class="panel mt"><div class="row between"><div><h3>Wholesale client pricing</h3><p class="field-hint mt-sm">Private negotiated pricing. Each client signs in with a username and password, and can stay signed in on their device for up to 30 days.</p></div><button class="btn primary small" data-action="new-wholesale">${icon('plus','icon-sm')} Add client</button></div>${wholesaleState.clients.length?`<div class="table-wrap mt"><table><thead><tr><th>Client</th><th>Username</th><th>Email</th><th>Default</th><th>Overrides</th><th>Status</th><th></th></tr></thead><tbody>${wholesaleState.clients.map(c=>`<tr><td><strong>${esc(c.name)}</strong></td><td>${esc(c.username)}</td><td>${esc(c.email)}</td><td>${esc(c.discount_percent)}% off</td><td>${c.product_discounts.length}</td><td>${badge(c.active?'Active':'Paused',c.active?'green':'orange')}</td><td class="right"><button class="btn light small" data-action="edit-wholesale" data-id="${c.id}">Edit</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty mt">No wholesale pricing profiles yet.</div>'}</section>`,'settings','Shop settings');}
async function loadAudit(){if(!owner())throw new Error('Owner access required.');const r=await api('/api/admin/events');staffShell(`<div class="page-heading"><div><h1>Activity, with a paper trail.</h1><p>Latest 300 staff actions, proof decisions and verified payment records.</p></div></div><section class="panel">${eventsView(r.events)}</section>`,'audit','Activity log');}

/* Customer portal: no internal costs, rates or staff notes */
async function loadPortal(){
  const hash=new URLSearchParams(location.hash.slice(1));const token=hash.get('token'),invoiceId=Number(hash.get('invoice'));
  if(token){history.replaceState(null,'','/portal');const result=await api('/api/portal/exchange','POST',{token});state.csrf=result.csrf;}
  try{const [job,rewards]=await Promise.all([api('/api/portal/job'),api('/api/portal/rewards')]);state.portalJob=job;state.portalRewards=rewards;if(invoiceId&&(job.invoices||[]).some(i=>i.id===invoiceId)){location.assign('/api/invoices/'+invoiceId);return;}renderPortal();}
  catch(error){app.innerHTML=publicHeader()+`<main class="portal-page"><section class="panel" style="max-width:620px;margin:60px auto"><div class="eyebrow mb">PRIVATE CUSTOMER PORTAL</div><h1>Your project lives here.</h1><p class="muted mt">Open the private link supplied by your shop to view your quote, approve artwork and pay your invoice.</p><div class="notice mt">${esc(error.message)}</div><p class="field-hint mt">Links expire after 14 days or when the shop replaces them. This link grants access to one job; keep it private.</p><a href="/" class="btn light mt">Back to pricing</a></section></main>`;}
}
function selfApprovalBox(j,accepted){
  const artwork=j.assets.filter(asset=>asset.kind==='artwork');
  const eligible=accepted&&!j.proofs.length&&artwork.length&&!j.quote.review_required&&!j.site_survey?.status?.includes('requested');
  if(!eligible)return '';
  return '<div class="notice info mt"><strong>Your uploads can be your proof.</strong><p class="mt-sm">Review every file, printed side and finished size, then approve once. The same artwork will not need a second approval.</p><button class="btn primary small mt-sm" data-action="portal-approve-previews">Review uploads & accept terms</button></div>';
}
function portalUploadApproval(){
  const j=state.portalJob,assets=j.assets.filter(asset=>asset.kind==='artwork');
  showModal('Approve uploaded artwork & accept terms',`<form data-form="portal-upload-approval" class="stack"><p class="field-hint">Open each source file and review every printed side. Assign every approved file to the matching product. Your approval covers these exact files and ordered sizes.</p>${assets.map(asset=>{const mapped=suggestedLines(asset.filename,j.quote.lines);return `<article class="checkout-proof-file"><a class="checkout-file-preview" href="/api/assets/${asset.id}" target="_blank" rel="noopener">${asset.mime==='image/png'?`<img src="/api/assets/${asset.id}" alt="${esc(asset.filename)}">`:'<span>PDF · Open every page ↗</span>'}</a><div><strong class="file-name">${esc(asset.filename)}</strong><label class="check mt-sm"><input type="checkbox" data-portal-proof-file="${asset.id}" ${/photo-mockup|reference/i.test(asset.filename)?'':'checked'}><span>Include this file in my approved proof</span></label><fieldset class="proof-file-mapping"><legend>Print this file on:</legend>${j.quote.lines.map((line,index)=>line.artwork_upload_disabled?'':`<label class="check"><input type="checkbox" data-portal-proof-asset="${asset.id}" data-portal-proof-line="${index}" ${mapped.includes(index)?'checked':''}><span>Item ${index+1} · ${esc(line.name)} · ${esc(line.width)} × ${esc(line.height)} in · Qty ${line.quantity}</span></label>`).join('')}</fieldset></div></article>`;}).join('')}${input('name','Your full name',j.customer_name,'text','required maxlength="120"')}${approvalAgreement(j.job_terms,j.approval_statement)}${formFooter('Approve artwork & accept terms')}</form>`,true);
}

function projectCenterOverview(j,accepted){
  const proof=j.proofs?.[0],balance=j.totals?.balance_cents||0;
  let next='We are reviewing your project',detail='Your request is saved. We will publish the next step here as soon as it is ready.',action='';
  if(j.published&&!accepted){
    next='Review your quote';
    detail='Confirm the project scope and price so we can move into artwork and proofing.';
    action='<a class="btn primary" href="#portal-quote">Review quote</a>';
  }else if(accepted&&proof?.status==='pending'){
    next='Approve your proof';
    detail='Review version '+proof.version+' carefully. Approve it or request changes before production.';
    action='<a class="btn primary" href="#portal-proof">Review proof</a>';
  }else if(accepted&&proof?.status==='changes_requested'){
    next='We are revising your proof';
    detail='Your requested changes are recorded. A new proof version will appear here when it is ready.';
  }else if(accepted&&['approved','approval_waived'].includes(proof?.status)&&balance>0){
    next='Complete payment';
    detail='Complete the required payment to keep production moving.';
    action='<a class="btn primary" href="#portal-payment">View payment</a>';
  }else if(j.stage==='production'){
    next='Your project is in production';
    detail='Your approved project is moving through production. We will update this page as it progresses.';
  }else if(j.stage==='finished'){
    next='Your project is complete';
    detail='Keep this page for your records, reorders, files and final project details.';
  }
  const artworkCount=(j.assets||[]).filter(a=>a.kind==='artwork').length;
  const proofState=proof?('Version '+proof.version+' · '+titleCase(proof.status)):(artworkCount?'Artwork received':'Waiting for artwork / proof');
  const paymentState=balance?money(balance)+' due':(j.published?'No balance due':'Quote pending');
  const scheduleState=j.due_date?('Requested '+j.due_date):(j.priority==='rush'?'Rush requested':'Not scheduled');
  return `<section class="project-center-overview">
    <article class="project-next-action"><div><span>NEXT STEP</span><h2>${esc(next)}</h2><p>${esc(detail)}</p></div>${action}</article>
    <div class="project-status-strip">
      <article><span>PROOF</span><strong>${esc(proofState)}</strong></article>
      <article><span>PAYMENT</span><strong>${esc(paymentState)}</strong></article>
      <article><span>SCHEDULE</span><strong>${esc(scheduleState)}</strong></article>
    </div>
  </section>`;
}
function renderPortal(){
  const j=state.portalJob,accepted=j.accepted_version===j.quote_version,co=j.checkout,custom=j.custom_checkout;
  const acceptsArtwork=j.quote.lines.some(line=>!line.artwork_upload_disabled);
  const index=['received','production','finished'].indexOf(j.stage);
  const returning=new URLSearchParams(location.search).get('payment');
  let payment='';
  if(co){
    if(co.status==='paid')payment='<div class="notice good mt">Payment received. Thank you!</div>';
    else if(['refunded','partly_refunded','payment_review'].includes(co.status))payment='<div class="notice mt">'+esc(titleCase(co.status))+'. Please contact us about this order.</div>';
    else payment=`${co.test_mode?'<div class="notice mt">Test checkout / no live payments</div>':''}<button class="btn primary wide mt" data-action="online-pay" ${co.can_pay?'':'disabled'}>Continue to secure payment ${icon('arrow')}</button><p class="field-hint mt-sm">${co.can_pay?'Review the final total on the secure payment page. Approved upload previews count as your proof. If artwork is still pending, printing waits for approval.':!accepted?'Review and accept the updated quote to unlock payment.':'Online payment is not connected or is currently paused. Please contact us.'}</p>`;
  }else if(j.totals.balance_cents===0)payment='<div class="notice good mt">Paid in full. Thank you!</div>';
  else if(custom?.status==='payment_review')payment='<div class="notice mt">Payment needs shop review. Please contact us before trying another payment.</div>';
  else if(custom?.available&&accepted)payment=`${custom.test_mode?'<div class="notice mt">Test checkout / no live payments</div>':''}<button class="btn primary wide mt" data-action="custom-pay">Approve & Pay ${icon('arrow')}</button><p class="field-hint mt-sm">${j.totals.prepayment_required?'Full payment is required upfront for jobs under $1,000. Pay the remaining balance securely by card.':'Your quote is approved. Choose the required deposit or pay the full remaining balance securely by card.'}</p>`;
  else if(j.payment_url&&accepted)payment=`<a href="${esc(j.payment_url)}" target="_blank" rel="noopener noreferrer" class="btn primary wide mt">Pay in QuickBooks ${icon('arrow')}</a><button class="btn light wide mt-sm" data-action="payment-notice">I have made a payment</button><p class="field-hint mt-sm">We verify QuickBooks payments before updating your balance.</p>`;
  else payment='<div class="notice info mt">Approve the current quote to unlock payment options.</div>';

  const projectDetails=`<details class="portal-more-details">
    <summary><span><strong>More project details</strong><small>Updates, proof history, scheduling, QR status and messages</small></span><span class="details-chevron">⌄</span></summary>
    <div class="portal-more-grid">
      ${proofHistory(j.proofs)}
      <section class="panel"><h3 class="mb">Order updates</h3>${eventsView(j.events.slice(0,12))}</section>
      <section class="panel"><h3>Schedule the next step</h3><p class="field-hint mt-sm">Request a site survey, consultation, installation window, or pickup coordination.</p><button class="btn light mt" data-action="portal-appointment">Request a time</button></section>
      <section class="panel"><h3>Shareable job-status QR</h3><p class="field-hint mt-sm">Creates a limited status link without quote, artwork, proof, payment, or customer details.</p><button class="btn light mt" data-action="portal-status-qr">Show status QR</button></section>
      <section class="panel"><h3 class="mb">Message the shop</h3><form data-form="portal-message" class="stack"><label class="field"><span>Your message</span><textarea name="message" required maxlength="3000" placeholder="Question about this project..."></textarea></label><div class="form-error"></div><button class="btn light">Send message ${icon('mail','icon-sm')}</button></form></section>
      <p class="tiny muted portal-private-note">Keep your private Project Center link secure. It includes quote and proof access.</p>
    </div>
  </details>`;

  app.innerHTML=publicHeader()+`<main class="portal-page">
    <section class="portal-hero">
      <div class="row between"><div><div class="eyebrow">PROJECT CENTER / ${esc(j.number)}</div><h1>${esc(j.title)}</h1><p class="muted mt-sm">${esc(j.customer_name)} · ${esc(customerStages[j.stage]||'Order received')}</p></div><button class="btn light small" data-action="portal-refresh">${icon('refresh','icon-sm')} Refresh</button></div>
      <ol class="customer-progress" aria-label="Order progress">${[['received','Order received'],['production','In production'],['finished','Finished']].map(([key,label],i)=>`<li class="${i<=index?'active':''}" ${i===index?'aria-current="step"':''}><span>${i<index?icon('check','icon-sm'):i+1}</span><strong>${label}</strong></li>`).join('')}</ol>
    </section>
    ${projectCenterOverview(j,accepted)}${j.invoices?.length?`<section class="panel mb"><h3>Invoices</h3><div class="stack mt">${j.invoices.map(i=>`<a class="btn light" href="/api/invoices/${i.id}" target="_blank" rel="noopener">View invoice ${esc(i.number)} · Quote v${i.quote_version}</a>`).join('')}</div></section>`:''}${j.site_survey?.status==='requested'?'<div class="notice mb">Site survey requested. The shop will confirm the extra fee and appointment. Printing is on hold until measurements are verified.</div>':''}
    ${returning==='received'&&co?.status==='awaiting_payment'?'<div class="notice info mb">We are confirming your payment. Please do not pay again while confirmation is pending.</div>':''}
    ${returning==='cancelled'?'<div class="notice mb">Checkout was cancelled. Your project is saved; you can resume payment below.</div>':''}
    <div class="portal-grid">
      <div class="stack">
        <section class="panel portal-primary-panel" id="portal-quote"><div class="panel-header"><div><div class="eyebrow">${co?'YOUR ORDER':'YOUR QUOTE'}</div><h2 class="mt-sm">${co?'Project details':j.published?'Review your quote':'We have your request'}</h2></div>${badge(accepted?'Confirmed':j.published?'Review quote':'Quote requested',accepted?'green':'orange')}</div>${!j.published?'<div class="notice info mb">Our team is reviewing your project and will publish your quote here.</div>':''}${quoteTable(j)}${j.adjustment_note?'<p class="tiny muted prewrap mt">'+esc(j.adjustment_note)+'</p>':''}${j.published&&!accepted?'<button class="btn primary mt" data-action="accept-quote">Review & accept quote</button>':''}</section>
        <section class="panel portal-primary-panel" id="portal-proof"><div class="eyebrow mb">PROOF</div><h2 class="mb">Your project proof</h2><p class="muted tiny mb">${j.proofs[0]?.status==='approval_waived'?'The shop has waived customer artwork approval for this proof.':'Check artwork, spelling, dimensions and placement. Production follows your approval.'}</p>${proofCard(j.proofs[0],accepted,j.job_terms)}${(j.proofs[0]?.approved_files||[]).map(file=>`<a class="file-row" href="/api/assets/${file.asset_id}" target="_blank" rel="noopener">${esc(file.filename)} · Approved source ↗</a>`).join('')}${selfApprovalBox(j,accepted)}<a class="link tiny mt" href="/terms" target="_blank" rel="noopener">Artwork & sizing terms ↗</a></section>
        ${acceptsArtwork?`<section class="panel"><div class="panel-header"><div><div class="eyebrow">FILES</div><h3>Your artwork</h3></div><button class="btn light small" data-action="portal-artwork">${icon('plus','icon-sm')} Upload artwork</button></div>${assetList(j.assets.filter(a=>a.kind==='artwork'))}</section>`:''}
        ${projectDetails}
      </div>
      <aside class="stack">
        <section class="panel portal-payment-card" id="portal-payment"><div class="eyebrow">${co?.tax_pending?'ORDER + DELIVERY, BEFORE TAX':'PAYMENT'}</div><div class="metric large mt-sm">${!j.published&&j.totals.total_cents===0?'Quote pending':money(j.totals.total_cents)}</div>${co?.tax_pending?'<p class="field-hint mt-sm">Tax is calculated for your shipping address at checkout.</p>':''}${customerTotals(j)}${co?'<p class="tiny muted mt">'+(co.fulfillment==='pickup'?'Local pickup: '+esc(co.pickup_address):'US shipping')+'</p>':''}${payment}</section>
        ${rewardsUi.portalBox(state.portalRewards)}
        ${j.payments.length?`<section class="panel"><h3 class="mb">Payments</h3>${paymentTable(j,true)}</section>`:''}
        ${j.stage==='finished'?`<section class="panel"><h3>Rate your completed project</h3><p class="field-hint mt-sm">Your review will be marked as verified.</p><form data-form="portal-review" class="stack mt">${select('rating','Rating',[['5','5 — Excellent'],['4','4 — Very good'],['3','3 — Good'],['2','2 — Fair'],['1','1 — Poor']],'5')}<label class="field"><span>Review (optional)</span><textarea name="comment" maxlength="1200" placeholder="What should future customers know?"></textarea></label><div class="form-error"></div><button class="btn primary wide">Submit review</button></form></section>`:''}
      </aside>
    </div>
  </main>`;
}
function customerTotals(j){const t=j.totals;return `<div class="mt"><div class="line-total"><span>Products & services</span><strong>${money(t.merchandise_cents+(t.rewards_discount_cents||0))}</strong></div>${t.rewards_discount_cents?'<div class="line-total"><span>Credits & points</span><strong>−'+money(t.rewards_discount_cents)+'</strong></div>':''}<div class="line-total"><span>Shipping</span><strong>${money(t.shipping_cents)}</strong></div><div class="line-total"><span>Tax</span><strong>${j.checkout?.tax_pending?'At checkout':money(t.tax_cents)}</strong></div><div class="line-total"><span>Payment received</span><strong>${money(t.paid_cents)}</strong></div><div class="line-total grand"><span>Balance</span><strong>${money(t.balance_cents)}${j.checkout?.tax_pending?' + tax':''}</strong></div></div>`;}

/* Dialog builders */
function quoteRevisionRow(line={},sourceIndex=''){
  const qty=line.quantity??1, unit=line.unit||'each', width=line.width??'', height=line.height??'';
  const artwork=line.artwork_required!==undefined?!!line.artwork_required:(!line.artwork_upload_disabled&&width!==''&&height!=='');
  return `<div class="quote-revision-line" data-quote-revision-line data-source-index="${sourceIndex}">
    <div class="quote-revision-main">
      <input data-revision-name value="${esc(line.name||'New service')}" placeholder="Product or service" aria-label="Product or service" required maxlength="120">
      <input data-revision-description value="${esc(line.description||'')}" placeholder="Description / scope" aria-label="Description or scope" maxlength="${line.sticker_pack?8000:500}">
      <input data-revision-quantity type="number" min=".01" step=".01" value="${esc(qty)}" aria-label="Quantity" required>
      <input data-revision-unit value="${esc(unit)}" placeholder="Unit" aria-label="Unit" maxlength="40" required>
      <input data-revision-width type="number" min=".01" step=".01" value="${esc(width)}" placeholder="W (in)" aria-label="Width inches">
      <input data-revision-height type="number" min=".01" step=".01" value="${esc(height)}" placeholder="H (in)" aria-label="Height inches">
      <input data-revision-price type="number" min="0" step=".01" value="${esc((line.sell_cents||0)/100)}" placeholder="Price $" aria-label="Customer line price" required>
      <input data-revision-cost type="number" min="0" step=".01" value="${esc((line.cost_cents||0)/100)}" placeholder="Cost $" aria-label="Internal estimated cost" required>
    </div>
    <div class="row between wrap quote-revision-tools"><label class="check tiny"><input data-revision-artwork type="checkbox" ${artwork?'checked':''}> Artwork / proof required</label><div class="row"><button type="button" class="btn ghost small" data-action="quote-line-up" aria-label="Move line up">↑</button><button type="button" class="btn ghost small" data-action="quote-line-down" aria-label="Move line down">↓</button><button type="button" class="btn danger small" data-action="remove-quote-line">Remove</button></div></div>
  </div>`;
}
function onlinePriceCorrectionModal(){
  const j=state.job;
  showModal('Correct unpaid online price',`<form data-form="online-price-correction" class="stack"><div class="notice info">${esc(j.number)}: ${num(j.quote.lines[0].quantity)} × ${esc(j.quote.lines[0].width)} × ${esc(j.quote.lines[0].height)} ${esc(j.quote.lines[0].name)}. Current product price: ${money(j.quote.subtotal_cents)}. The old payment link will be closed. The customer will receive the lower quote and must accept it before paying.</div>${input('new_price','Corrected product price ($)','','number','min="35" step=".01" required')}<label class="field"><span>Reason shown on the customer quote</span><textarea name="reason" maxlength="1000" required placeholder="Corrected sticker pricing"></textarea></label>${checkbox('confirm','I reviewed the new price and want to email this corrected quote to the customer.')}${formFooter('Save correction and email customer')}</form>`,true);
}
function editQuoteModal(){const j=state.job;showModal('Edit quote lines & final charges',`<form data-form="edit-quote" class="stack"><div class="notice info">Edit existing products or add one-off services directly to this quote. Saving creates a new quote version, clears customer acceptance and removes the previous payment link.</div><div class="panel-header"><div><h3>Products & services</h3><p class="field-hint mt-sm">Line prices are customer totals for that line. Internal cost is used only for the margin estimate. Leave width and height blank for services such as design, installation, removal or permit handling.</p></div><button type="button" class="btn light small" data-action="add-quote-service">${icon('plus','icon-sm')} Add product / service</button></div><div id="quote-revision-lines">${j.quote.lines.map((line,i)=>quoteRevisionRow(line,i)).join('')}</div><div class="divider"></div><h3>Quote-level charges</h3><div class="fields">${input('extra_price','Legacy additional services adjustment ($)',j.extra_price_cents/100,'number','min="0" step=".01"')}${input('extra_cost','Legacy additional cost adjustment ($)',j.extra_cost_cents/100,'number','min="0" step=".01"')}${input('price_override','Agreed merchandise + services price override ($)',j.price_override_cents===null?'':j.price_override_cents/100,'number','min="0" step=".01"')}${input('deposit_percent','Deposit % for jobs $1,000 and up',j.deposit_percent,'number','min="0" max="100" step=".1"')}${input('shipping','Customer delivery / shipping charge ($)',j.totals.shipping_cents/100,'number','min="0" step=".01"')}${input('tax','Verified sales tax amount ($)',j.totals.tax_cents/100,'number','min="0" step=".01"')}</div><p class="field-hint">Jobs under $1,000 require full payment upfront, regardless of the deposit percentage. For new work, use separate quote lines above instead of the legacy adjustment fields. The agreed-price override replaces the product/service subtotal, but not shipping or tax.</p><label class="field"><span>Customer-visible quote note</span><textarea name="adjustment_note" maxlength="2000">${esc(j.adjustment_note)}</textarea></label>${checkbox('charges_verified','I checked the scope, product/service prices, estimated costs, tax treatment and delivery charges for this job.',j.charges_verified)}${formFooter('Save revised quote')}</form>`,true);}
function scheduleModal(){const j=state.job;showModal('Schedule & assign this job',`<form data-form="schedule" class="stack">${input('due_date','Due date',j.due_date||'','date')}${select('assignee_id','Job owner',[[0,'Unassigned'],...state.users.filter(u=>u.active).map(u=>[u.id,u.name])],j.assignee_id||0)}${select('priority','Priority',[['normal','Normal'],['rush','Rush']],j.priority)}${formFooter()}</form>`);}
function proofUploadModal(){showModal('Publish a complete proof package',`<form data-form="upload-proof" class="stack"><div class="notice">Include every item in the job. For multiple panels, upload one combined image or a multi-page PDF. A new version replaces the current proof for approval but preserves earlier decisions.</div>${input('label','Proof title','Complete job proof','text','required maxlength="180"')}<label class="field"><span>PNG, JPEG or PDF / maximum 50 MB</span><input type="file" name="file" accept=".png,.jpg,.jpeg,.pdf" required></label><label class="field"><span>Customer-visible proof notes</span><textarea name="note" maxlength="3000"></textarea></label>${checkbox('covers_all_items','This proof package covers all products and panels in the job.')}<p class="field-hint">PDFs are download-only. Clients must review every page before approving.</p>${formFooter('Publish proof version')}</form>`);}
function artworkModal(portal=false){const job=portal?state.portalJob:state.job;showModal('Upload artwork or a reference',`<form data-form="artwork" data-job-id="${job.id}" data-portal="${portal}" class="stack"><label class="field"><span>PNG, JPEG or PDF / maximum 50 MB</span><input type="file" name="file" accept=".png,.jpg,.jpeg,.pdf" required></label><p class="field-hint">Artwork is a source/reference file, not an approved proof. Images are normalized to PNG for safe display. PDF originals are stored for download.</p>${formFooter('Upload file')}</form>`);}
function layoutModal(){const j=state.job,art=j.assets.filter(a=>a.mime==='image/png'&&a.kind==='artwork'),printable=j.quote.lines.map((l,i)=>({l,i})).filter(x=>x.l.artwork_required!==false&&!x.l.artwork_upload_disabled&&x.l.width!==''&&x.l.height!=='');if(!printable.length)throw new Error('This quote has no product lines that require an artwork layout.');showModal('Generate a dimensioned panel layout',`<form data-form="layout" class="stack"><div class="notice info">Service-only quote lines are excluded. Each printable panel uses its saved width and height at one relative scale.</div>${printable.map(({l,i})=>select('art_'+i,(l.description||l.name)+' / '+l.width+'" x '+l.height+'"', [['','Blank measurement template'],...art.map(a=>[a.id,a.filename])],'')).join('')}${select('fit','Artwork fitting',[['contain','Fit whole artwork (may leave margins)'],['cover','Fill panel (may crop artwork)']],'contain')}${checkbox('publish_as_proof','Publish as a complete proof for customer approval (artwork must be assigned to every printable product).')}<p class="field-hint">Leave the box unchecked to create a reference layout only. Upload image artwork first to assign it to printable products.</p>${formFooter('Generate layout')}</form>`);}
function paymentLinkModal(){const j=state.job;showModal('Attach a QuickBooks payment destination',`<form data-form="payment-link" class="stack"><div class="notice info">Create the invoice in QuickBooks, then paste its customer-facing online payment link here. Confirm that the invoice customer and amount match this accepted quote.</div>${select('kind','Link type',[['invoice','Invoice-specific online payment page (recommended)'],['payment_link','Standalone QuickBooks payment link']],j.payment_kind)}${input('invoice_reference','QuickBooks invoice / link reference',j.invoice_reference,'text','required')}${input('url','Customer-facing HTTPS QuickBooks / Intuit link',j.payment_url||'','url','required')}<p class="field-hint">A standalone payment link is not equivalent to paying an existing invoice. This app validates the URL host but cannot verify its invoice or amount without an API connection.</p>${formFooter('Save payment link')}</form>`);}
function verifyPaymentModal(){const j=state.job;showModal('Record a payment verified in QuickBooks',`<form data-form="verify-payment" class="stack"><div class="notice">This records an already received payment. It does not charge a card, initiate a payment or create an entry in QuickBooks.</div><div class="fields">${input('amount','Amount received ($)',(j.totals.deposit_remaining_cents||j.totals.balance_cents)/100,'number',`min="0.01" max="${j.totals.balance_cents/100}" step=".01" required`)}${input('reference','Unique QuickBooks transaction reference','','text','required maxlength="200"')}</div><label class="field"><span>Internal verification note</span><textarea name="note" maxlength="1000"></textarea></label>${checkbox('verified_in_quickbooks','I verified the actual transaction and amount in QuickBooks. This reference has not already been recorded.')}${formFooter('Record verified payment')}</form>`);}
function editProductModal(id=null){
  const original=state.products.find(p=>p.id===id);
  const p=original?structuredClone(original):{name:'New custom product',category:'Signs',workflow_id:3,active:1,public:1,config:structuredClone(state.products[0]?.config||{})};
  state.editProduct=p;
  const c=p.config;
  showModal(original?'Edit '+p.name:'Add a product',`<form data-form="product" class="stack"><div class="fields">${input('name','Product name',p.name,'text','required maxlength="120"')}${input('category','Category',p.category,'text','required maxlength="60"')}${select('workflow_id','Default workflow',state.workflows.map(w=>[w.id,w.name]),p.workflow_id)}${select('unit','Customer quantity style',[['piece','Pieces / stickers / labels'],['sqft','Panels / square-foot products']],c.unit)}</div><label class="field"><span>Customer-facing description / included services</span><textarea name="description" maxlength="700">${esc(c.description)}</textarea></label><h3>Price and cost inputs</h3><div class="fields three">${input('sell_per_sqft','Selling rate / sq ft ($)',c.sell_per_sqft,'number','min="0" step=".01" required')}${input('cost_per_sqft','Material / bundled cost per sq ft ($)',c.cost_per_sqft,'number','min="0" step=".01" required')}${input('minimum_price','Product line minimum ($)',c.minimum_price,'number','min="0" step=".01" required')}${input('setup_price','Setup selling price ($)',c.setup_price,'number','min="0" step=".01" required')}${input('setup_cost','Setup cost ($)',c.setup_cost,'number','min="0" step=".01" required')}${input('waste_percent','Material waste %',c.waste_percent,'number','min="0" max="200" step=".1" required')}${input('labor_minutes_per_unit','Additional labor minutes per piece/panel',c.labor_minutes_per_unit,'number','min="0" step=".1" required')}</div><p class="field-hint">Do not add labor here if it is already bundled into the square-foot rate. Costs receive the shop's configured buffer. Customer selling price is protected by the target-margin floor.</p>${c.sticker_pack?`<h3>Sticker pack additions</h3><div class="fields three">${input('pack_header_4_price','Included cardstock header / pack ($)',c.pack_header_4_price??'1.50','number','min="0" step=".01" required')}${input('pack_design_price','Artwork creation / different sticker design ($)',c.pack_design_price??'25.00','number','min="0" step=".01" required')}${input('pack_packaging_price','Packaging & assembly / pack ($)',c.pack_packaging_price??'1.00','number','min="0" step=".01" required')}</div><p class="field-hint">Sticker designs use the current Die-cut stickers rates, sizes and quantity breaks. Every pack includes a cardstock header, bag and assembly. Custom artwork is optional; package size may vary.</p>`:''}<h3>Sizes and quantities</h3><div class="fields three">${input('min_width','Minimum width (in)',c.min_width||0.1,'number','min=".1" step=".01" required')}${input('min_height','Minimum height (in)',c.min_height||0.1,'number','min=".1" step=".01" required')}${input('default_width','Default width (in)',c.default_width,'number','min=".1" step=".01" required')}${input('default_height','Default height (in)',c.default_height,'number','min=".1" step=".01" required')}${input('max_width','Largest auto-quote width (in)',c.max_width,'number','min=".1" step=".01" required')}${input('max_height','Largest auto-quote height (in)',c.max_height,'number','min=".1" step=".01" required')}${input('max_quantity','Maximum quantity',c.max_quantity,'number','min="1" step="1" required')}</div><label class="field"><span>Graduated quantity bands / start: multiplier (one per line)</span><textarea name="tiers" required>${esc((c.tiers||[{from:1,multiplier:'1'}]).map(t=>t.from+':'+t.multiplier).join('\n'))}</textarea></label><p class="field-hint">Example: 1:1, then 100:0.9 on the next line. Units 1-99 use the full rate; units 100 onward get the lower rate. Earlier units are not repriced, so totals do not fall at a tier boundary.</p><div class="stack-sm">${checkbox('active','Product is active',!!p.active)}${checkbox('public','Show in the customer calculator',!!p.public)}${checkbox('instant','Allow online purchase within the size limits (no installation)',c.instant)}${checkbox('supports_multiple_dimensions','Allow multiple panel / window dimensions in the customer calculator',!!c.supports_multiple_dimensions)}${checkbox('self_approve_artwork','Customer may approve their uploaded print-ready artwork',!!c.self_approve_artwork)}${checkbox('requires_installation','Requires installation - always request a quote',c.requires_installation)}${checkbox('is_wrap','Wrap product - always request a quote',c.is_wrap)}</div>${formFooter(original?'Save product version':'Create product')}</form>`,true);
}
function workflowRow(step,index){return `<div class="workflow-edit-row" data-step><span class="tiny muted">${index+1}</span><input data-step-title value="${esc(step.title)}" aria-label="Task title" required><input data-step-department value="${esc(step.department)}" aria-label="Department" required><select data-step-gate aria-label="Gate">${['none','quote','deposit','production','delivery'].map(g=>`<option ${step.gate===g?'selected':''}>${g}</option>`).join('')}</select><input data-step-deps value="${esc(step.depends_on.join(','))}" aria-label="Prerequisite step numbers"><button type="button" class="close-btn" data-action="remove-step" aria-label="Remove step">&times;</button></div>`;}
function workflowModal(id=null){const existing=state.workflows.find(w=>w.id===id);state.editWorkflow=existing?structuredClone(existing):{name:'New production workflow',steps:structuredClone(state.workflows[0].steps)};const w=state.editWorkflow;showModal(existing?'Edit workflow':'Create workflow',`<form data-form="workflow" class="stack">${input('name','Workflow name',w.name,'text','required maxlength="120"')}<div class="notice info">Prerequisites use earlier step numbers, separated by commas. A blank list allows parallel work. Include a production gate and end with a delivery gate. Adjust prerequisite numbers after removing steps.</div><div><div class="workflow-edit-row workflow-edit-head"><span>#</span><span>TASK</span><span>DEPARTMENT</span><span>GATE</span><span>NEEDS</span><span></span></div><div id="workflow-rows">${w.steps.map(workflowRow).join('')}</div></div><button type="button" class="btn light" data-action="add-step">${icon('plus','icon-sm')} Add step</button>${formFooter(existing?'Save new workflow version':'Create workflow')}</form>`,true);}
function approvalModal(action){const j=state.portalJob;showModal(action==='approve'?'Approve artwork & accept terms':'Request a proof revision',`<form data-form="proof-decision" data-decision="${action}" class="stack"><div class="notice ${action==='approve'?'info':''}">${action==='approve'?'You are approving proof package version '+j.proofs[0].version+'. Review the exact file, every panel and all dimensions before continuing.':'The current proof will be marked Changes requested. The designer must publish a new version before it can be approved.'}</div>${input('name','Your full name','','text','required maxlength="120"')}<label class="field"><span>${action==='approve'?'Optional comments':'Describe the changes needed'}</span><textarea name="comment" maxlength="3000" ${action==='approve'?'':'required'}></textarea></label>${action==='approve'?approvalAgreement(j.job_terms,j.approval_statement):''}${formFooter(action==='approve'?'Approve artwork & accept terms':'Send change request')}</form>`);}
async function refreshAfterTask(){if(location.hash.startsWith('#job/'))await loadJob(state.job.id);else await loadQueue();}
function customDimensionRow(index){return `<div class="dimension-row" data-custom-dimension><div class="fields four">${input('custom_label_'+index,'Label / area','','text','maxlength="120" placeholder="Driver side, panel 1..."')}${input('custom_width_'+index,'Width (in)','','number','min=".1" max="10000" step=".01"')}${input('custom_height_'+index,'Height (in)','','number','min=".1" max="10000" step=".01"')}${input('custom_qty_'+index,'Qty',1,'number','min="1" max="100000" step="1"')}</div><button type="button" class="btn light small" data-action="remove-custom-dimension">Remove</button></div>`;}

function wholesaleEditor(client=null){
  const products=state.wholesaleAdmin?.products||[], overrides=new Map((client?.product_discounts||[]).map(x=>[String(x.product_id),x.discount_percent]));
  state.editWholesale=client;
  showModal(client?'Edit wholesale client':'Add wholesale client',`<form data-form="wholesale-client" class="stack">
    <div class="notice info">Wholesale clients sign in with a saved username and password. Their negotiated pricing stays active on that device for up to 30 days. Product-specific discounts override the default discount.</div>
    <div class="fields">${input('name','Client / company name',client?.name||'','text','required maxlength="120"')}${input('username','Username',client?.username||'','text','required minlength="3" maxlength="60" autocomplete="off"')}${input('email','Wholesale contact email',client?.email||'','email','required maxlength="254"')}${input('discount_percent','Default discount %',client?.discount_percent||0,'number','min="0" max="90" step=".1" required')}</div>
    ${client?checkbox('active','Wholesale pricing active',!!client.active):''}
    <div><h3>Product-specific discounts <span class="muted tiny">(optional)</span></h3><div class="stack-sm mt-sm">${products.map(p=>`<div class="row between"><span>${esc(p.name)}</span><input data-wholesale-product="${p.id}" type="number" min="0" max="90" step=".1" placeholder="Use default" value="${esc(overrides.get(String(p.id))||'')}" style="max-width:120px"></div>`).join('')}</div></div>
    ${client?checkbox('reset_password','Generate a new wholesale password',false):''}
    ${formFooter(client?'Save wholesale profile':'Create wholesale client')}</form>`,true);
}
function showWholesaleCredentials(username,password){
  showModal('Save wholesale login',`<div class="stack"><div class="notice">The temporary password is displayed only once. Send the username and password securely to the approved wholesale client.</div>${input('saved_username','Username',username,'text','readonly')}${input('saved_password','Temporary password',password,'text','readonly')}<button class="btn primary" data-action="close">Saved securely</button></div>`);
}

/* Every mutating action calls the backend; the DOM is never the price authority. */
const actions = {
 'owner-release-rewards':async()=>{await api(`/api/admin/rewards/jobs/${state.job.id}/release`,'POST',{confirm:true});toast('Unused balance returned to the client.');await loadJob(state.job.id);},
 'portal-approve-previews':()=>portalUploadApproval(),
 'complete-site-survey':completeSiteSurveyModal,
 'usdot-reset-layout':()=>{resetUsdotPositions();recalculate();},
 'usdot-font':b=>{
   const form=$('#calculator'),font=usdotFont(b.dataset.font);if(!form)return;
   form.elements.usdot_style.value=font.id;
   const current=$('.usdot-font-current'),sample=$('.usdot-font-current-sample');
   if(current){current.textContent=font.name;current.className='usdot-font-current usdot-font-'+font.id;}
   if(sample){sample.className='usdot-font-current-sample usdot-font-'+font.id;}
   b.closest('details')?.removeAttribute('open');updateUsdotPreview();recalculate();
 },
 'online-pay':async()=>{const r=await api('/api/portal/checkout','POST',{});location.href=r.url;},
 'custom-pay':()=>{const c=state.portalJob.custom_checkout,options=[];if(c?.can_pay_deposit&&c.deposit_cents<c.balance_cents)options.push(['deposit','Required deposit - '+money(c.deposit_cents)]);if(c?.can_pay_total)options.push(['total','Pay remaining balance - '+money(c.balance_cents)]);if(!options.length)throw new Error('No card payment is currently due.');showModal('Approve & Pay',`<form data-form="custom-payment" class="stack"><div class="notice info">Your current quote is approved. Choose how much you want to pay now. You will complete payment on Stripe's secure checkout page.</div>${select('payment_kind','Payment amount',options,options[0][0])}<p class="field-hint">A deposit reduces the remaining balance. Paying the total clears the current balance. Artwork approval remains a separate production step.</p>${formFooter('Continue to secure payment')}</form>`);},
 close:()=>closeModal(),
 refresh:()=>route(),
 'email-test':async()=>{const r=await api('/api/admin/email-test','POST',{});toast('Test email sent to '+r.recipient+'.');await loadSettings();},
 'wholesale-login':()=>showModal('Wholesale sign in',`<form data-form="wholesale-login" class="stack"><div class="notice info">Sign in once to use your negotiated wholesale pricing. This device can stay signed in for up to 30 days.</div>${input('username','Username','','text','required minlength="3" maxlength="60" autocomplete="username"')}${input('password','Password','','password','required minlength="12" maxlength="128" autocomplete="current-password"')}${formFooter('Sign in')}</form>`),
 'wholesale-clear':async()=>{state.wholesaleToken='';state.wholesaleName='';state.wholesaleEmail='';localStorage.removeItem('wholesale_token');localStorage.removeItem('wholesale_name');localStorage.removeItem('wholesale_email');toast('Wholesale pricing signed out.');await calculatorView();},
 'new-wholesale':()=>wholesaleEditor(),
 'edit-wholesale':b=>wholesaleEditor((state.wholesaleAdmin?.clients||[]).find(x=>x.id===Number(b.dataset.id))),
 'portal-refresh':()=>loadPortal(),
 'portal-status-qr':async()=>{const r=await api('/api/portal/status-link','POST',{});showModal('Shareable job status',`<div class="status-qr-wrap"><img src="${esc(r.qr_url)}" alt="QR code for limited job status"><p class="field-hint">Anyone with this QR can see only the job number and coarse production status.</p><label class="field"><span>Status link</span><input value="${esc(r.status_url)}" readonly></label></div>`);},
 'portal-appointment':()=>showModal('Request scheduling',`<form data-form="portal-appointment" class="stack"><div class="notice info">Choose a preferred date and time window. This is a request, not a confirmed appointment; the shop will follow up with availability. Site surveys have an extra fee, confirmed before scheduling, and hold printing until measurements are verified.</div>${select('kind','What do you need?',[['site_survey','Site survey / measurements'],['consultation','Project consultation'],['installation','Installation scheduling'],['pickup','Pickup coordination']],'site_survey')}<div class="fields">${input('requested_date','Preferred date','','date','required')}${select('window','Preferred time',[['Morning','Morning'],['Afternoon','Afternoon'],['Any time','Any time']],'Morning')}</div>${input('location','Location / address (if applicable)','','text','maxlength="500"')}<label class="field"><span>Scheduling notes</span><textarea name="note" maxlength="2000"></textarea></label><div class="form-error"></div>${formFooter('Send scheduling request')}</form>`),
 print:()=>window.print(),
 'choose-category':async b=>{state.selectedCategory=b.dataset.category;sessionStorage.setItem('storefront_category',state.selectedCategory);state.selectedProduct=null;history.pushState(null,'','/');await calculatorView();},
 'choose-product':async b=>{state.selectedProduct=Number(b.dataset.id);const product=state.catalog.products.find(p=>p.id===state.selectedProduct);history.pushState(null,'',productPath(product));await calculatorView();},
 quantity:async b=>{$('#calculator').elements.quantity.value=b.dataset.value;await recalculate();},
 'request-order':()=>{const form=$('#calculator');if(form&&!form.reportValidity())return;orderModal();},
 'design-quote':()=>showModal('Need design?',`<form data-form="design-quote" class="stack"><div class="notice info">Tell us what you need designed. We’ll review the scope and quote the design service before production.</div><div class="fields">${input('customer_name','Your name','','text','required maxlength="120"')}${input('customer_email','Email','','email','required maxlength="254"')}${input('phone','Phone (optional)','','tel')}${input('title','Project / product','','text','required maxlength="180"')}</div><label class="field"><span>Design brief</span><textarea name="notes" required maxlength="5000" placeholder="What are we designing? Include wording, colors, style, size, deadline, and where it will be used."></textarea></label><label class="field"><span>Logos, sketches or reference files (optional)</span><input name="artwork" type="file" accept=".png,.jpg,.jpeg,.pdf" multiple></label><p class="field-hint">Attach multiple reference files, up to 50 MB each.</p><label class="sr-only">Leave blank<input name="website" tabindex="-1" autocomplete="off"></label>${formFooter('Request design quote')}</form>`,true),
 'add-wrap-dimension':b=>{const cfg=state.catalog.products.find(p=>p.id===state.selectedProduct).config,count=all('[data-wrap-dimension]').length;if(count>=20)throw new Error('Maximum 20 size rows.');$('#wrap-dimensions').insertAdjacentHTML('beforeend',wrapDimensionRow(cfg,count,'','',1));recalculate();},
 'remove-wrap-dimension':b=>{if(all('[data-wrap-dimension]').length<=1)return;b.closest('[data-wrap-dimension]').remove();recalculate();},
 'add-custom-dimension':()=>{const box=$('#custom-dimensions'),count=all('[data-custom-dimension]',box).length;if(count>=20)throw new Error('Maximum 20 optional dimension rows.');box.insertAdjacentHTML('beforeend',customDimensionRow(count));},
 'remove-custom-dimension':b=>b.closest('[data-custom-dimension]').remove(),
 'custom-quote':()=>showModal('Request a custom quote',`<form data-form="custom-quote" class="stack"><div class="notice info">Use this for specialty fabrication, CNC or laser-cut work, dimensional signs, fleet graphics, bulk orders, custom materials, or anything not listed in the standard products.</div><div class="fields">${input('customer_name','Your name','','text','required maxlength="120"')}${input('customer_email','Email','','email','required maxlength="254"')}${input('phone','Phone (optional)','','tel')}${select('project_type','Project type',[['Custom fabricated sign','Custom fabricated sign'],['CNC / routed sign','CNC / routed sign'],['Laser-cut acrylic','Laser-cut acrylic'],['Dimensional lettering','Dimensional lettering'],['Fleet / multiple vehicles','Fleet / multiple vehicles'],['Bulk order','Bulk order'],['Other custom project','Other custom project']],'Custom fabricated sign')}</div><div class="fields">${input('quantity','Quantity / approximate scope','','text','maxlength="120"')}${input('vehicle_count','Fleet vehicle count (if applicable)','','text','maxlength="120"')}</div><div><div class="row between mb"><div><h3>Dimensions <span class="muted tiny">(optional)</span></h3><p class="field-hint">Add as many individual panels, pieces, or vehicle areas as you know.</p></div><button type="button" class="btn light small" data-action="add-custom-dimension">${icon('plus','icon-sm')} Add dimensions</button></div><div id="custom-dimensions" class="stack-sm"></div></div><label class="field"><span>Tell us about the project</span><textarea name="notes" required maxlength="5000" placeholder="Material, finish, deadline, installation needs, vehicle types, or anything else that helps us quote it."></textarea></label><label class="field"><span>Reference files or artwork (optional)</span><input name="artwork" type="file" accept=".png,.jpg,.jpeg,.pdf" multiple></label><p class="field-hint">You can attach multiple files, up to 50 MB each.</p><label class="sr-only">Leave blank<input name="website" tabindex="-1" autocomplete="off"></label>${formFooter('Request custom quote')}</form>`,true),
 'board-mode':b=>{state.boardMode=b.dataset.value;all('[data-action="board-mode"]').forEach(x=>x.classList.toggle('active',x===b));renderBoard();},
 'queue-filter':b=>{state.queueFilter=b.dataset.value;all('[data-action="queue-filter"]').forEach(x=>x.classList.toggle('active',x===b));renderQueue();},
 'report-trend-range':b=>{if(!reportTrendOptions[b.dataset.value]||!state.reportData)return;state.reportTrendRange=b.dataset.value;const panel=$('.report-trends');if(!panel)return;all('[data-action="report-trend-range"]',panel).forEach(button=>{const selected=button.dataset.value===state.reportTrendRange;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});$('#report-trend-chart',panel).innerHTML=reportTrendContent(state.reportData);},
 'job-tab':b=>{state.jobTab=b.dataset.value;renderJob();},
 'return-platform':async()=>{const destination=state.user.support_return;await api('/api/auth/logout','POST');location.href=destination;},
 logout:async()=>{const r=await api('/api/auth/logout','POST');state.csrf=r.csrf;state.user=null;location.href='/staff';},
 password:()=>showModal('Change your password',`<form data-form="password" class="stack">${input('current_password','Current password','','password','required autocomplete="current-password"')}${input('new_password','New password (12-128 characters)','','password','required minlength="12" maxlength="128" autocomplete="new-password"')}${input('confirm_password','Repeat new password','','password','required minlength="12" autocomplete="new-password"')}${formFooter('Update password')}</form>`),
 'claim-job':async()=>{await api(`/api/staff/jobs/${state.job.id}/claim`,'POST');toast('Job assigned to you.');await loadJob(state.job.id);},
 'share-job':()=>showModal('Create or replace the client link',`<div class="stack"><p class="muted">This creates a private, 14-day link for this job. Anyone with the link can view the job and submit customer approvals.</p><div class="notice">Any earlier link and customer session for this job will stop working. Send the new link to your client.</div><button class="btn primary" data-action="confirm-share">Create private client link</button></div>`),
 'confirm-share':async()=>{const j=state.job,r=await api(`/api/staff/jobs/${j.id}/share`,'POST');state.lastShare=r.portal_url;showModal('Your private client link',`<div class="stack"><p class="muted">Valid for 14 days. Share only with the customer authorized to approve this job.</p><input id="share-link" value="${esc(r.portal_url)}" readonly aria-label="Private client link"><div class="row wrap"><button class="btn primary" data-action="copy-share">Copy link</button><a class="btn light" href="${esc(r.portal_url)}" target="_blank" rel="noopener noreferrer">Preview customer portal ${icon('arrow','icon-sm')}</a><a class="btn light" href="mailto:${esc(j.customer_email)}?subject=${encodeURIComponent(j.number+' - your project quote and proof')}&body=${encodeURIComponent('Please use this private link to review your job, approve the current quote and proof, and access your payment link:\n\n'+r.portal_url+'\n\nThis link expires in 14 days. Please keep it private.')}">Open email draft</a></div><p class="field-hint">Copy/share and opening your email application are supported. The server does not send an email automatically.</p></div>`);},
 'copy-share':async()=>{try{await navigator.clipboard.writeText(state.lastShare);toast('Private link copied.');}catch{$('#share-link').select();toast('Select and copy the highlighted link.');}},
 'cancel-job':()=>showModal('Cancel this job?',`<form data-form="cancel-job" class="stack"><div class="notice">This removes the job from the active queue but preserves its quote, files, payments and audit history. It does not issue a refund.</div><label class="field"><span>Reason for cancellation</span><textarea name="reason" required maxlength="1000"></textarea></label>${formFooter('Cancel job')}</form>`),
 'waive-proof':()=>{
   const job=state.job,proof=job.proofs[0];
   showModal('Waive customer artwork approval',`<form class="stack" data-form="waive-proof" data-job="${job.id}" data-proof="${proof.id}" data-version="${job.quote_version}">
     <p>Waive customer approval for ${esc(job.number)}, proof version ${proof.version}. The shop will record your decision and reason. No email will be sent.</p>
     <label class="field"><span>Reason for waiver</span><textarea name="reason" required maxlength="1000"></textarea></label>
     <div class="form-error"></div><button class="btn primary">Apply waiver</button></form>`);
 },
 'email-proof-approval':b=>{const p=state.job.proofs[0];if(!p||p.id!==Number(b.dataset.id))throw new Error('Reload the current proof.');showModal('Record approval received by email',`<form data-form="email-proof-approval" data-id="${p.id}" class="stack"><div class="notice info">Proof version ${p.version}: ${esc(p.label)}. Open the exact proof file and verify that the client's email approves this version and its full scope.</div><a class="btn light" href="/api/assets/${p.asset_id}" target="_blank" rel="noopener">Open proof file</a>${input('name','Customer name','','text','required maxlength="120"')}${input('approved_at','Approval email date and time','','datetime-local','required')}<label class="field"><span>Email reference (subject, sender or message ID)</span><textarea name="email_reference" required maxlength="1000"></textarea></label>${checkbox('confirm','I verified the customer approved this exact proof and order scope by email.')}<p class="field-hint">This records your verification; it does not claim the customer accepted terms in the portal.</p>${formFooter('Record email approval')}</form>`);},
 'send-proof':async b=>{const r=await api(`/api/staff/jobs/${state.job.id}/proofs/${b.dataset.id}/send`,'POST',{});toast(r.email_sent?'Proof approval email sent.':'Proof link saved, but email delivery failed. Check Email status in Shop settings.',!r.email_sent);await loadJob(state.job.id);},
 'self-approve-artwork':b=>showModal('Approve artwork & accept terms',`<form data-form="self-approve-artwork" data-id="${b.dataset.id}" class="stack"><div class="notice info">Use this only when your uploaded file is fully designed and ready to print as supplied. ${esc(shopName())} will use this exact file as the approved proof.</div>${input('name','Your full name','','text','required maxlength="120"')}${approvalAgreement(state.portalJob.job_terms,state.portalJob.approval_statement)}${formFooter('Approve artwork & accept terms')}</form>`),
 'edit-quote':()=>editQuoteModal(),
 'online-price-correction':()=>onlinePriceCorrectionModal(),
 'publish-quote':()=>showModal('Publish this reviewed quote',`<form data-form="publish" class="stack"><div class="notice">The client will see version ${state.job.quote_version} for ${money(state.job.totals.total_cents)}. Publishing does not create a QuickBooks invoice.</div>${checkbox('reviewed','I reviewed the dimensions, included services, material costs, labor, taxes, delivery and final price. The quote is ready for the client.')}${formFooter('Publish customer quote')}</form>`),
 'schedule-job':()=>scheduleModal(),
 task:async b=>{await api(`/api/staff/tasks/${b.dataset.id}/action`,'POST',{action:b.dataset.value});toast('Task updated.');await refreshAfterTask();},
 'block-task':b=>showModal('Flag a blocked task',`<form data-form="block-task" data-id="${b.dataset.id}" class="stack"><label class="field"><span>What is preventing this task from moving?</span><textarea name="note" required maxlength="2000" placeholder="Waiting on material, missing artwork, machine issue..."></textarea></label>${formFooter('Mark blocked')}</form>`),
 'add-task':()=>showModal('Add a job-specific task',`<form data-form="add-task" class="stack">${input('title','Task name','','text','required maxlength="120"')}${input('department','Department','Production','text','required maxlength="60"')}${select('gate','Approval / payment gate',[['none','None - intake work'],['quote','Accepted quote'],['deposit','Accepted quote + deposit'],['production','Quote + approved proof + deposit'],['delivery','Production checks + paid balance']],'production')}<label class="field"><span>Prerequisites (select any earlier tasks required)</span><select name="dependencies" multiple size="5">${state.job.tasks.map(t=>`<option value="${t.id}">${t.position}. ${esc(t.title)}</option>`).join('')}</select></label><p class="field-hint">This adds a task to this job only. Update workflow templates for future jobs. Customize checklists before production starts.</p>${formFooter('Add task')}</form>`),
 'upload-artwork':()=>artworkModal(false),
 'portal-artwork':()=>artworkModal(true),
 'upload-proof':()=>proofUploadModal(),
 layout:()=>layoutModal(),
 'payment-link':()=>paymentLinkModal(),
 'verify-payment':()=>verifyPaymentModal(),
 'void-payment':b=>showModal('Correct a payment record',`<form data-form="void-payment" data-id="${b.dataset.id}" class="stack"><div class="notice">This only reverses the local verification record. It does not refund money or change QuickBooks. Reconcile the accounting transaction separately.</div><label class="field"><span>Reason for correcting the record</span><textarea name="reason" required maxlength="1000"></textarea></label>${formFooter('Void local record')}</form>`),
 'add-line':()=>{if(all('[data-quote-line]').length>=30)throw new Error('Maximum 30 product lines.');$('#quote-lines').insertAdjacentHTML('beforeend',quoteEditRow(all('[data-quote-line]').length));},
 'remove-line':b=>{if(all('[data-quote-line]').length===1)throw new Error('Keep at least one product line.');b.closest('[data-quote-line]').remove();},
 'add-quote-service':()=>{if(all('[data-quote-revision-line]').length>=30)throw new Error('Maximum 30 quote lines.');$('#quote-revision-lines').insertAdjacentHTML('beforeend',quoteRevisionRow({},''));},
 'remove-quote-line':b=>{if(all('[data-quote-revision-line]').length===1)throw new Error('Keep at least one quote line.');b.closest('[data-quote-revision-line]').remove();},
 'quote-line-up':b=>{const row=b.closest('[data-quote-revision-line]'),prev=row.previousElementSibling;if(prev)row.parentNode.insertBefore(row,prev);},
 'quote-line-down':b=>{const row=b.closest('[data-quote-revision-line]'),next=row.nextElementSibling;if(next)row.parentNode.insertBefore(next,row);},
 'edit-product':b=>editProductModal(Number(b.dataset.id)),
 'new-product':()=>editProductModal(),
 'edit-workflow':b=>workflowModal(Number(b.dataset.id)),
 'new-workflow':()=>workflowModal(),
 'add-step':()=>{const count=all('[data-step]').length;if(count>=40)throw new Error('Maximum 40 steps.');$('#workflow-rows').insertAdjacentHTML('beforeend',workflowRow({title:'New task',department:'Production',gate:'delivery',depends_on:count?[count]:[]},count));},
 'remove-step':b=>{b.closest('[data-step]').remove();all('[data-step]').forEach((row,i)=>row.firstElementChild.textContent=i+1);},
 'new-user':()=>showModal('Invite a teammate',`<form data-form="new-user" class="stack">${input('name','Full name','','text','required maxlength="120"')}${input('email','Email','','email','required')}${select('role','Access level',[['employee','Employee - jobs, design and production'],['admin','Owner/admin - pricing, people and payments']],'employee')}<p class="field-hint">A random password is displayed once after creation. Share it securely; this pilot does not send invitation emails.</p>${formFooter('Create teammate')}</form>`),
 'reset-user':b=>showModal('Reset this teammate password?',`<div class="stack"><p class="muted">All existing sessions for this teammate will be signed out. A new random password will be shown once.</p><button class="btn primary" data-action="confirm-reset-user" data-id="${b.dataset.id}">Reset password</button></div>`),
 'confirm-reset-user':async b=>{const r=await api(`/api/admin/users/${b.dataset.id}`,'PATCH',{reset_password:true});showCredentials(r.temporary_password);await loadTeam();},
 'toggle-user':async b=>{await api(`/api/admin/users/${b.dataset.id}`,'PATCH',{active:b.dataset.value==='true'});toast('Account access updated.');await loadTeam();},
 'accept-quote':()=>showModal('Accept your project quote',`<form data-form="accept-quote" class="stack"><div class="notice info">Quote version ${state.portalJob.quote_version} / Total ${money(state.portalJob.totals.total_cents)} / ${(state.portalJob.checkout||state.portalJob.totals.prepayment_required)?'Payment required '+money(state.portalJob.totals.total_cents):'Required deposit '+money(state.portalJob.totals.deposit_cents)}.</div>${input('name','Your full name','','text','required maxlength="120"')}${checkbox('confirm','I verified the products, dimensions, supplied measurements, scope, charges and total. I accept this quote and the Artwork, Sizing & Production Terms.')+termsDetails(state.portalJob.job_terms)}<p class="field-hint">Artwork approval is a separate step. Production begins only after the required approvals and payment are verified.</p>${formFooter('Accept quote')}</form>`),
 'approve-proof':()=>approvalModal('approve'),
 'request-changes':()=>approvalModal('request_changes'),
 'payment-notice':()=>showModal('Let the shop know you paid',`<form data-form="payment-notice" class="stack"><div class="notice info">The shop will verify your transaction in QuickBooks. Reporting it here does not change your balance until it is verified.</div>${input('reference','Payment reference / receipt identifier','','text','required maxlength="200"')}${formFooter('Send payment notice')}</form>`),
};
function showCredentials(password){showModal('Save the new account password',`<div class="stack"><div class="notice">This password is displayed only once. Share it securely, then have the teammate change it after signing in.</div><input value="${esc(password)}" readonly aria-label="Temporary password"><p class="muted tiny">The server stores a password hash, not this readable password.</p><button class="btn primary" data-action="close">Saved securely</button></div>`);}

const forms = {
 'complete-site-survey':async(f,d)=>{const jobId=Number(f.dataset.jobId);await api(`/api/staff/jobs/${jobId}/site-survey/complete`,'POST',{note:d.note,confirm:!!d.confirm,quote_version:Number(f.dataset.quoteVersion),reviewed_surveys:reviewedSurveys(f)});closeModal();toast('Site survey verified and completed.');await loadJob(jobId);},
 'portal-upload-approval':async(f,d)=>{const selected=all('[data-portal-proof-file]:checked',f).map(input=>Number(input.dataset.portalProofFile));const files=selected.map(id=>{const asset=state.portalJob.assets.find(item=>item.id===id);return {asset_id:id,sha256:asset.sha256,line_indices:all(`[data-portal-proof-asset="${id}"]:checked`,f).map(input=>Number(input.dataset.portalProofLine))};});await api('/api/portal/artwork-preview/approve','POST',{name:d.name,confirm:!!d.confirm,terms_version:state.portalJob.job_terms.version,quote_version:state.portalJob.quote_version,files});closeModal();toast('Your upload previews are approved for print.');await loadPortal();},
 login:async(f,d)=>{const r=await api('/api/auth/login','POST',d);state.user=r.user;state.csrf=r.csrf;await route();},
 'report-filter':async(f,d)=>loadReports({start:d.start,end:d.end}),
 calculator:async()=>{await recalculate();},
 'wholesale-login':async(f,d)=>{const r=await api('/api/wholesale/activate','POST',{username:d.username,password:d.password});state.wholesaleToken=r.token;state.wholesaleName=r.client.name;state.wholesaleEmail=r.client.email;localStorage.setItem('wholesale_token',r.token);localStorage.setItem('wholesale_name',r.client.name);localStorage.setItem('wholesale_email',r.client.email);closeModal();toast('Wholesale pricing applied.');await calculatorView();},
 'wholesale-client':async(f,d)=>{const product_discounts={};all('[data-wholesale-product]',f).forEach(x=>{if(x.value!=='')product_discounts[x.dataset.wholesaleProduct]=x.value;});const payload={name:d.name,username:d.username,email:d.email,discount_percent:d.discount_percent,product_discounts,active:state.editWholesale?!!d.active:true,reset_password:!!d.reset_password};const r=state.editWholesale?await api('/api/admin/wholesale/'+state.editWholesale.id,'PUT',payload):await api('/api/admin/wholesale','POST',payload);closeModal();await loadSettings();if(r.temporary_password)showWholesaleCredentials(r.username||d.username,r.temporary_password);else toast('Wholesale pricing updated.');},
 'design-quote':async(f,d)=>{
   const files=[...f.elements.artwork.files];delete d.artwork;
   if(files.some(file=>file.size>50*1024*1024))throw new Error('Each reference file must be 50 MB or smaller.');
   const r=await api('/api/custom-requests','POST',{customer_name:d.customer_name,customer_email:d.customer_email,phone:d.phone,project_type:'Design services — '+d.title,notes:d.notes,website:d.website||'',dimensions:[],referral_code:referralCode()});
   const token=new URL(r.portal_url).hash.slice(7);const x=await api('/api/portal/exchange','POST',{token});state.csrf=x.csrf;
   let uploadError='';
   for(const file of files){try{const fd=new FormData();fd.append('file',file);await api(`/api/jobs/${r.job_id}/artwork`,'POST',fd);}catch(e){uploadError=e.message;break;}}
   closeModal();history.pushState(null,'','/portal');await loadPortal();
   showModal('Design request received',`<div class="stack"><h3>${esc(r.number)}</h3><p class="muted">We’ll review the design scope and prepare a quote.</p>${uploadError?'<div class="notice">Your request is saved, but a reference file did not upload: '+esc(uploadError)+'. You can upload it from the project page.</div>':''}<button class="btn primary wide" data-action="close">Open my request</button></div>`);
 },
 'cancel-job':async(f,d)=>{await api(`/api/staff/jobs/${state.job.id}/cancel`,'POST',{reason:d.reason});closeModal();toast('Job cancelled and removed from the active queue.');location.hash='dashboard';},
 'self-approve-artwork':async(f,d)=>{await api(`/api/portal/artwork/${f.dataset.id}/approve`,'POST',{name:d.name,confirm:!!d.confirm,terms_version:state.portalJob.job_terms.version});closeModal();toast('Artwork approved for print.');await loadPortal();},
 'public-order':async(f,d)=>{
   const buy=state.canBuy&&!d.site_survey_requested;
   const review=checkoutProof.submission(f,buy),files=review.files;
   delete d.artwork;
   if(files.some(item=>item.file.size>50*1024*1024))throw new Error('Each artwork file must be 50 MB or smaller.');
   const {order:r,problem,checkout,artworkApproved,paymentFailed}=await submitOrderCheckout({api,setCsrf:value=>{state.csrf=value;},buy,quote:state.quote,review,payload:{...d,confirm:!!d.confirm,terms_version:state.catalog.job_terms.version,site_survey_requested:!!d.site_survey_requested,rush_requested:!!d.rush_requested,request_id:state.orderRequestId,items:state.currentQuoteItems,fingerprint:state.quote.fingerprint,wholesale_token:state.wholesaleToken,referral_code:referralCode()}});
   if(state.projectCheckout&&!problem)shop.clear();
   checkoutProof.clear();closeModal();history.pushState(null,'','/portal');
   if(checkout?.url){location.href=checkout.url;return;}
   await loadPortal();
   showModal('Your order is saved',`<div class="stack"><h3>${esc(r.number)}</h3><p class="muted">${artworkApproved?'Your artwork approval and accepted terms are saved with this order.':'Your project is saved. Check your private order page for the next step.'}</p><label class="field"><span>Private project link</span><input value="${esc(r.portal_url)}" readonly></label>${problem?'<div class="notice">'+esc(problem)+' Your files and project remain saved in this browser.</div>':''}${buy&&paymentFailed?'<button class="btn primary wide" data-action="online-pay">Retry secure payment '+icon('arrow')+'</button>':'<button class="btn primary wide" data-action="close">Open my order</button>'}</div>`);
 },
 'custom-quote':async(f,d)=>{
   const files=[...f.elements.artwork.files];delete d.artwork;
   if(files.some(file=>file.size>50*1024*1024))throw new Error('Each artwork file must be 50 MB or smaller.');
   const dimensions=all('[data-custom-dimension]',f).map(row=>{const fields=all('input',row);return {label:fields[0].value,width:fields[1].value,height:fields[2].value,quantity:fields[3].value};}).filter(x=>x.width||x.height);
   const r=await api('/api/custom-requests','POST',{...d,dimensions,referral_code:referralCode()});
   const token=new URL(r.portal_url).hash.slice(7);const x=await api('/api/portal/exchange','POST',{token});state.csrf=x.csrf;
   let uploadError='';
   for(const file of files){try{const fd=new FormData();fd.append('file',file);await api(`/api/jobs/${r.job_id}/artwork`,'POST',fd);}catch(e){uploadError=e.message;break;}}
   closeModal();history.pushState(null,'','/portal');await loadPortal();
   showModal('Custom quote request received',`<div class="stack"><h3>${esc(r.number)}</h3><p class="muted">We have your project details and will review them for a custom quote.</p>${uploadError?'<div class="notice">Your request is saved, but the file was not uploaded: '+esc(uploadError)+'. You can upload it from your order page.</div>':''}<button class="btn primary wide" data-action="close">Open my request</button></div>`);
 },
 'new-job':async(f,d)=>{const items=all('[data-quote-line]',f).map(row=>({product_id:Number($('[data-line-product]',row).value),description:$('[data-line-description]',row).value,width:$('[data-line-width]',row).value,height:$('[data-line-height]',row).value,quantity:$('[data-line-quantity]',row).value}));const r=await api('/api/staff/jobs','POST',{...d,workflow_id:Number(d.workflow_id),items});toast('Job, quote and production checklist created.');location.hash='job/'+r.job_id;},
 'online-price-correction':async(f,d)=>{const r=await api(`/api/staff/jobs/${state.job.id}/online-price-correction`,'POST',{version:state.job.quote_version,new_price:d.new_price,reason:d.reason,confirm:!!d.confirm});closeModal();toast(r.customer_notified?'Corrected quote emailed to customer.':'Price corrected. Email was not delivered; share the updated portal link with the customer.');await loadJob(state.job.id);},
 'edit-quote':async(f,d)=>{const lines=all('[data-quote-revision-line]',f).map(row=>({source_index:row.dataset.sourceIndex===''?null:Number(row.dataset.sourceIndex),name:$('[data-revision-name]',row).value,description:$('[data-revision-description]',row).value,quantity:$('[data-revision-quantity]',row).value,unit:$('[data-revision-unit]',row).value,width:$('[data-revision-width]',row).value,height:$('[data-revision-height]',row).value,sell_total:$('[data-revision-price]',row).value,cost_total:$('[data-revision-cost]',row).value,artwork_required:$('[data-revision-artwork]',row).checked}));await api(`/api/staff/jobs/${state.job.id}/quote`,'POST',{...d,lines,version:state.job.quote_version,charges_verified:!!d.charges_verified});closeModal();toast('New quote version saved. Publish when reviewed.');await loadJob(state.job.id);},
 publish:async(f,d)=>{await api(`/api/staff/jobs/${state.job.id}/publish`,'POST',{reviewed:!!d.reviewed,version:state.job.quote_version});closeModal();toast('Quote published to the customer portal.');await loadJob(state.job.id);},
 schedule:async(f,d)=>{await api(`/api/staff/jobs/${state.job.id}/meta`,'PATCH',{...d,assignee_id:Number(d.assignee_id)||null});closeModal();toast('Schedule updated.');await loadJob(state.job.id);},
 'block-task':async(f,d)=>{await api(`/api/staff/tasks/${f.dataset.id}/action`,'POST',{action:'block',note:d.note});closeModal();await refreshAfterTask();},
 'add-task':async(f,d)=>{await api(`/api/staff/jobs/${state.job.id}/tasks`,'POST',{title:d.title,department:d.department,gate:d.gate,dependencies:[...f.elements.dependencies.selectedOptions].map(o=>Number(o.value))});closeModal();await loadJob(state.job.id);},
 artwork:async(f)=>{await api(`/api/jobs/${f.dataset.jobId}/artwork`,'POST',new FormData(f));closeModal();toast('Artwork uploaded.');if(f.dataset.portal==='true')await loadPortal();else await loadJob(state.job.id);},
 'waive-proof':async(f,d)=>{
   await api(`/api/staff/jobs/${f.dataset.job}/proofs/${f.dataset.proof}/waive`,'POST',{reason:d.reason,quote_version:Number(f.dataset.version)});
   closeModal();toast('Customer artwork approval waived.');await loadJob(Number(f.dataset.job));
 },
 'email-proof-approval':async(f,d)=>{await api(`/api/staff/jobs/${state.job.id}/proofs/${f.dataset.id}/email-approval`,'POST',{name:d.name,approved_at:d.approved_at,email_reference:d.email_reference,confirm:!!d.confirm});closeModal();toast('Email approval recorded.');await loadJob(state.job.id);},
 'upload-proof':async(f)=>{await api(`/api/staff/jobs/${state.job.id}/proofs`,'POST',new FormData(f));closeModal();toast('New proof version is ready for review.');await loadJob(state.job.id);},
 layout:async(f,d)=>{const artwork={};Object.entries(d).filter(([k,v])=>k.startsWith('art_')&&v).forEach(([k,v])=>artwork[k.slice(4)]=Number(v));const r=await api(`/api/staff/jobs/${state.job.id}/layout`,'POST',{artwork,fit:d.fit,publish_as_proof:!!d.publish_as_proof});closeModal();await loadJob(state.job.id);showModal(d.publish_as_proof?'Complete proof generated':'Reference layout generated',`<div class="stack"><p class="muted">${d.publish_as_proof?'The new proof is now available in the customer portal for approval.':'This is a reference template, not an approval-eligible proof.'}</p><a class="btn primary" href="/api/assets/${r.asset_id}" target="_blank" rel="noopener">Open dimensioned layout ${icon('arrow')}</a><p class="field-hint">Preview only. No bleed, full-size print scale, ICC output or RIP/cut path is included.</p></div>`);},
 'payment-link':async(f,d)=>{await api(`/api/staff/jobs/${state.job.id}/payment-link`,'POST',d);closeModal();toast('QuickBooks link attached.');await loadJob(state.job.id);},
 'verify-payment':async(f,d)=>{await api(`/api/staff/jobs/${state.job.id}/payments`,'POST',{...d,verified_in_quickbooks:!!d.verified_in_quickbooks});closeModal();toast('Payment recorded and production checks updated.');await loadJob(state.job.id);},
 'void-payment':async(f,d)=>{await api(`/api/staff/payments/${f.dataset.id}/void`,'POST',d);closeModal();toast('Local verification record voided. QuickBooks was not changed.');await loadJob(state.job.id);},
 'staff-message':async(f,d)=>{await api(`/api/staff/jobs/${state.job.id}/message`,'POST',{message:d.message,public:!!d.public});toast('Job update saved.');await loadJob(state.job.id);},
 product:async(f,d)=>{const p=state.editProduct;const config={...p.config};for(const key of ['unit','description','sell_per_sqft','cost_per_sqft','minimum_price','setup_price','setup_cost','waste_percent','labor_minutes_per_unit','min_width','min_height','default_width','default_height','max_width','max_height','max_quantity'])config[key]=d[key];for(const key of ['pack_header_4_price','pack_packaging_price','pack_design_price'])if(d[key]!==undefined)config[key]=d[key];config.instant=!!d.instant;config.supports_multiple_dimensions=!!d.supports_multiple_dimensions;config.self_approve_artwork=!!d.self_approve_artwork;config.requires_installation=!!d.requires_installation;config.is_wrap=!!d.is_wrap;config.tiers=d.tiers.split('\n').map(x=>x.trim()).filter(Boolean).map(line=>{const [from,multiplier]=line.split(':');if(!from||!multiplier)throw new Error('Each quantity band must use start:multiplier.');return {from:Number(from),multiplier:multiplier.trim()};});const body={name:d.name,category:d.category,workflow_id:Number(d.workflow_id),active:!!d.active,public:!!d.public,config,version:p.version};await api('/api/admin/products'+(p.id?'/'+p.id:''),p.id?'PUT':'POST',body);state.catalog=await api('/api/catalog');closeModal();toast('Product saved. Existing jobs remain unchanged.');await loadProducts();},
 workflow:async(f,d)=>{const w=state.editWorkflow,steps=all('[data-step]',f).map(row=>({title:$('[data-step-title]',row).value,department:$('[data-step-department]',row).value,gate:$('[data-step-gate]',row).value,depends_on:$('[data-step-deps]',row).value.split(',').map(v=>v.trim()).filter(Boolean).map(Number)}));await api('/api/admin/workflows'+(w.id?'/'+w.id:''),w.id?'PUT':'POST',{name:d.name,steps,version:w.version});closeModal();toast('Workflow saved for new jobs.');await loadWorkflows();},
 settings:async(f,d)=>{await api('/api/admin/settings','PUT',{...d,rates_live:!!d.rates_live,checkout_enabled:!!d.checkout_enabled,checkout_tax_reviewed:!!d.checkout_tax_reviewed,checkout_pickup_enabled:!!d.checkout_pickup_enabled,checkout_shipping_enabled:!!d.checkout_shipping_enabled});state.catalog=await api('/api/catalog');toast('Shop defaults saved.');await loadSettings();},
 'new-user':async(f,d)=>{const r=await api('/api/admin/users','POST',d);showCredentials(r.temporary_password);await loadTeam();},
 password:async(f,d)=>{if(d.new_password!==d.confirm_password)throw new Error('The new passwords do not match.');const r=await api('/api/auth/password','POST',{current_password:d.current_password,new_password:d.new_password});state.csrf=r.csrf;closeModal();toast('Password changed. Other sessions were signed out.');},
 'accept-quote':async(f,d)=>{await api('/api/portal/accept-quote','POST',{name:d.name,confirm:!!d.confirm,terms_version:state.portalJob.job_terms.version,version:state.portalJob.quote_version});closeModal();toast('Quote accepted.');await loadPortal();},
 'custom-payment':async(f,d)=>{const r=await api('/api/portal/custom-checkout','POST',{payment_kind:d.payment_kind});if(r.paid){closeModal();toast('Payment received.');await loadPortal();return;}location.href=r.url;},
 'proof-decision':async(f,d)=>{await api(`/api/portal/proofs/${state.portalJob.proofs[0].id}/decision`,'POST',{action:f.dataset.decision,name:d.name,comment:d.comment,confirm:!!d.confirm,terms_version:state.portalJob.job_terms.version});closeModal();toast(f.dataset.decision==='approve'?'Proof approval recorded.':'Changes sent to the designer.');await loadPortal();},
 'portal-message':async(f,d)=>{await api('/api/portal/message','POST',{message:d.message});toast('Message saved to your job.');await loadPortal();},
 'portal-appointment':async(f,d)=>{await api('/api/portal/appointment-request','POST',d);closeModal();toast('Scheduling request sent. The shop will confirm availability.');await loadPortal();},
 'portal-review':async(f,d)=>{await api('/api/portal/review','POST',d);toast('Thank you. Your verified review was saved.');await loadPortal();},
 'payment-notice':async(f,d)=>{const r=await api('/api/portal/payment-notice','POST',d);closeModal();toast(r.message);await loadPortal();},
};

const marketingDashboard=createMarketingDashboard({api,staffShell,esc,money,forms,toast});
const emailIntake=createEmailIntake({api,staffShell,esc,showModal,closeModal,forms,actions,toast});
const crmDashboard=createCrmDashboard({api,staffShell,esc,money,showModal,closeModal,forms,actions,toast});
const surveysDashboard=createSiteSurveys({api,state,esc,staffShell,showModal,actions,forms});
checkoutProof=createCheckoutProof({state,esc,shop:()=>shop,toast});
rewardsUi=createRewards({api,state,esc,money,date,showModal,closeModal,toast,staffShell,input,select,checkbox,formFooter,actions,forms,loadPortal});
shop=createShop({rewardsAccountBox:wallet=>rewardsUi.accountBox(wallet),state,app,api,esc,money,input,select,formFooter,showModal,closeModal,toast,publicHeader,publicProductName,productPath,setPublicSeo,storefrontProductsFor,productIcon,productImage,realWorkGallery,calculatorView,recalculate,currentItems,orderModal,actions,forms});

document.addEventListener('click',async event=>{
  const button=event.target.closest('[data-action]');if(!button||button.disabled)return;
  const handler=actions[button.dataset.action];if(!handler)return;
  event.preventDefault();button.disabled=true;
  try{await handler(button);}catch(error){toast(error.message,true);}
  finally{button.disabled=false;}
});
document.addEventListener('submit',async event=>{
  const form=event.target.closest('form[data-form]');if(!form)return;
  event.preventDefault();const handler=forms[form.dataset.form];if(!handler)return;
  const button=$('button[type="submit"],button:not([type])',form),errorBox=$('.form-error',form);
  if(errorBox)errorBox.textContent='';if(button)button.disabled=true;
  try{await handler(form,Object.fromEntries(new FormData(form)));}
  catch(error){if(errorBox)errorBox.textContent=error.message;else toast(error.message,true);}
  finally{if(button)button.disabled=false;}
});
document.addEventListener('input',event=>{
  if(event.target.closest('#calculator')){clearTimeout(state.calcTimer);if($('#continue-btn'))$('#continue-btn').disabled=true;state.calcTimer=setTimeout(()=>recalculate(),250);}
  if(event.target.id==='job-search')renderBoard();
  if(event.target.closest('.usdot-config'))updateUsdotPreview();
  if(event.target.closest('#calculator')&&['width','height'].includes(event.target.name))updateUsdotPreview();
});
document.addEventListener('change',event=>{
  if(event.target.id==='usdot-logo-file'){loadUsdotLogo(event.target.files?.[0]).then(()=>recalculate()).catch(e=>toast(e.message,true));return;}
  if(event.target.name==='usdot_identity'){updateUsdotPreview();recalculate();}
  if(event.target.name==='coverage_option'){all('.coverage-card').forEach(card=>card.classList.toggle('selected',card.contains(event.target)));updateCoverageVisuals();recalculate();}
  if(event.target.name==='vehicle_type'&&event.target.closest('#calculator')){updateCoverageVisuals();recalculate();}
  if(event.target.matches('[data-line-product]')){const row=event.target.closest('[data-quote-line]'),p=state.products.find(p=>p.id===Number(event.target.value));const w=$('[data-line-width]',row),h=$('[data-line-height]',row),q=$('[data-line-quantity]',row);w.value=p.config.default_width;w.min=p.config.min_width||0.1;h.value=p.config.default_height;h.min=p.config.min_height||0.1;q.value=1;q.min=1;}
  if(event.target.name==='size_preset'&&event.target.closest('#calculator')){const form=$('#calculator');if(event.target.value!=='custom'){const parts=event.target.value.split('|');form.elements.width.value=parts[0];form.elements.height.value=parts[1];}form.elements.width.readOnly=event.target.value!=='custom';form.elements.height.readOnly=event.target.value!=='custom';updateUsdotPreview();recalculate();}
  if(event.target.name==='placement'&&event.target.closest('#calculator')){const form=$('#calculator'),product=state.catalog.products.find(p=>p.id===state.selectedProduct),choice=(product?.config.placement_options||[]).find(x=>x.id===event.target.value);if(choice){form.elements.width.value=choice.width;form.elements.height.value=choice.height;}form.elements.width.readOnly=event.target.value!=='custom';form.elements.height.readOnly=event.target.value!=='custom';recalculate();}
  if(event.target.name==='usdot_style'||event.target.name?.startsWith('usdot_')&&event.target.name.endsWith('_points'))updateUsdotPreview();
});
let usdotTransform=null;
document.addEventListener('pointerdown',event=>{
  const item=event.target.closest('[data-usdot-key]'),preview=item?.closest('#usdot-preview');if(!item||!preview||item.hidden)return;
  const mode=event.target.closest('[data-usdot-transform]')?.dataset.usdotTransform||'move',key=item.dataset.usdotKey,form=$('#calculator'),p=usdotPosition(key);
  usdotSelectedKey=key;updateUsdotPreview();event.preventDefault();item.setPointerCapture?.(event.pointerId);
  const bounds=item.getBoundingClientRect(),centerX=bounds.left+bounds.width/2,centerY=bounds.top+bounds.height/2;
  const fieldName=usdotSizeField(key),field=fieldName?form?.elements[fieldName]:null;
  usdotTransform={
    mode,key,item,preview,pointerId:event.pointerId,startClientX:event.clientX,startClientY:event.clientY,
    startX:Number(p.x),startY:Number(p.y),startRotation:Number(p.rotation||0),centerX,centerY,
    startAngle:Math.atan2(event.clientY-centerY,event.clientX-centerX)*180/Math.PI,
    startDistance:Math.max(8,Math.hypot(event.clientX-centerX,event.clientY-centerY)),
    field,startSize:Number(field?.value)||(key==='logo'?42:32)
  };
});
document.addEventListener('pointermove',event=>{
  if(!usdotTransform)return;
  const t=usdotTransform,p=t.preview.getBoundingClientRect(),transform=usdotPosition(t.key);
  if(t.mode==='move'){
    transform.x=Math.max(0,Math.min(100,t.startX+(event.clientX-t.startClientX)/p.width*100));
    transform.y=Math.max(0,Math.min(100,t.startY+(event.clientY-t.startClientY)/p.height*100));
  }else if(t.mode==='resize'&&t.field){
    const distance=Math.max(4,Math.hypot(event.clientX-t.centerX,event.clientY-t.centerY)),ratio=distance/t.startDistance;
    const min=t.key==='logo'?10:8,max=t.key==='logo'?95:300;
    t.field.value=Math.round(Math.max(min,Math.min(max,t.startSize*ratio)));
  }else if(t.mode==='rotate'){
    const angle=Math.atan2(event.clientY-t.centerY,event.clientX-t.centerX)*180/Math.PI;
    let rotation=t.startRotation+(angle-t.startAngle);rotation=((rotation+180)%360+360)%360-180;
    if(event.shiftKey)rotation=Math.round(rotation/15)*15;
    transform.rotation=Number(rotation.toFixed(1));
  }
  updateUsdotPreview();
});
function finishUsdotTransform(){
  if(!usdotTransform)return;usdotTransform.item.releasePointerCapture?.(usdotTransform.pointerId);usdotTransform=null;recalculate();
}
document.addEventListener('pointerup',finishUsdotTransform);
document.addEventListener('pointercancel',finishUsdotTransform);
window.addEventListener('hashchange',()=>route().catch(e=>toast(e.message,true)));
window.addEventListener('popstate',()=>route().catch(e=>toast(e.message,true)));
async function boot(){
  const publicFallback=app.querySelector('main.seo-home, main.seo-catalog, main.seo-product');
  try{let s=await api('/api/session');state.csrf=s.csrf;
   if(location.pathname==='/staff'&&location.hash.startsWith('#support=')){
    const token=new URLSearchParams(location.hash.slice(1)).get('support');history.replaceState(null,'','/staff');
    const result=await api('/api/auth/platform-support','POST',{token});state.csrf=result.csrf;s=await api('/api/session');
   }
   state.user=s.user;if(s.user)window.TampaAnalytics?.excludeStaff();state.catalog=await api('/api/catalog');const customer=await api('/api/customer');state.customer=customer.customer;await route();}
  catch(error){
    if(publicFallback){
      // Keep the server-rendered storefront available when startup requests fail.
      app.replaceChildren(publicFallback);
      return;
    }
    app.innerHTML=`<div class="initial-loading"><h1>Unable to open the workspace</h1><p class="muted">${esc(error.message)}</p><a class="btn primary" href="/">Try again</a></div>`;
  }
}
boot();
