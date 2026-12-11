let fbPriceData=null,fbPriceLoading=false;
function fbSafeLink(value){
 try{const u=new URL(value);return u.protocol==='https:'&&(u.hostname==='facebook.com'||u.hostname.endsWith('.facebook.com'))?u.href:''}catch(e){return ''}
}
function renderFBPrices(){
 if(!fbPriceData)return;
 const q=$('fbSearch').value.trim().toLocaleLowerCase(),brand=$('fbBrand').value,seller=$('fbSeller').value,sort=$('fbSort').value;
 const rows=fbPriceData.listings.filter(x=>(!brand||x.brand===brand)&&(!seller||[x.seller,x.seller_company].join('｜')===seller)&&(!q||[x.model,x.brand,x.year,x.condition,x.accessories,x.seller,x.seller_company].join(' ').toLocaleLowerCase().includes(q)));
 rows.sort((a,b)=>sort==='price_asc'?a.price_ntd-b.price_ntd:sort==='price_desc'?b.price_ntd-a.price_ntd:String(b.date).localeCompare(String(a.date)));
 $('fbCount').textContent=`顯示 ${rows.length} / ${fbPriceData.listings.length} 筆`;
 $('fbCards').innerHTML=rows.map(x=>{
  const post=fbSafeLink(x.post_url),photo=fbSafeLink(x.photo_url);
  const preview=x.photo_preview_url;
  const image=typeof preview==='string'&&/^\/api\/fb-prices\/photos\/[0-9]{1,24}$/.test(preview)
   ?`<a class="fb-photo" href="${esc(preview)}" target="_blank" rel="noopener noreferrer"><img src="${esc(preview)}" alt="${esc(x.model)} 原貼文照片" loading="lazy" decoding="async"></a>`
   :'<p class="muted fb-photo-status">原圖尚未匯入</p>';
  const link=(url,label)=>url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:10px 0;margin-right:18px;color:#215f9b">${label} ↗</a>`:'';
  return `<article class="market-card" style="overflow-wrap:anywhere"><div class="top"><span class="tag">${esc(x.seller_company||'未註明店家')}</span><span class="muted">${esc(x.date)}</span></div><p style="margin:10px 0 5px">賣家：${esc(x.seller)}</p><div class="muted">${esc(x.brand)}</div><h3 style="margin:8px 0;line-height:1.5">${esc(x.model)}</h3>${image}<div class="price" style="font-size:26px;margin:12px 0">NT$ ${Number(x.price_ntd).toLocaleString('zh-TW')}</div><dl style="display:grid;grid-template-columns:52px minmax(0,1fr);gap:8px;margin:0;line-height:1.6"><dt class="muted">年份</dt><dd style="margin:0">${esc(x.year||'未註明')}</dd><dt class="muted">錶況</dt><dd style="margin:0">${esc(x.condition||'未註明')}</dd><dt class="muted">配件</dt><dd style="margin:0">${esc(x.accessories||'未註明')}</dd></dl><p class="muted" style="font-size:12px;margin-bottom:0">${esc(x.group||fbPriceData.source_group||'')}</p>${link(post,'查看 FB 貼文')}${link(photo,'查看 FB 原圖')}</article>`;
 }).join('')||'<p class="muted">沒有符合條件的 FB 商品。</p>';
 $('fbCards').querySelectorAll('.fb-photo img').forEach(img=>{
  img.addEventListener('error',()=>{
   const status=document.createElement('p');
   status.className='muted fb-photo-status';
   status.textContent='暫時無法顯示原圖';
   img.parentElement.replaceWith(status);
  });
 });
}
async function loadFBPrices(){
 if(fbPriceLoading)return;
 fbPriceLoading=true;$('fbUpdated').textContent='讀取 FB 商品資料…';
 try{
  const r=await fetch('/api/fb-prices',{cache:'no-store'});
  if(!r.ok)throw Error(r.status===401?'登入已過期，請重新登入':'FB 資料讀取失敗，請重新載入');
  const data=await r.json();if(!Array.isArray(data.listings))throw Error('FB 資料格式異常');
  fbPriceData=data;
  const options=(id,values,label)=>{const old=$(id).value;$(id).innerHTML=`<option value="">${label}</option>`+values.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('');$(id).value=values.includes(old)?old:''};
  options('fbBrand',[...new Set(data.listings.map(x=>x.brand))].sort(),'全部品牌');
  options('fbSeller',[...new Set(data.listings.map(x=>[x.seller,x.seller_company].join('｜')))].sort(),'全部賣家／店家');
  const stamp=new Date(data.updated_at);$('fbUpdated').textContent='匯入資料時間：'+(Number.isNaN(stamp.getTime())?'未提供':stamp.toLocaleString('zh-TW',{timeZone:'Asia/Taipei'}))+' · '+data.listings.length+' 筆';
  renderFBPrices();
 }catch(e){$('fbUpdated').textContent=e.message}finally{fbPriceLoading=false}
}
