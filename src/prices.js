'use strict';
let editingItems=[],manageOnly=false;
function editPrices(focus='',manage=false){
 manageOnly=manage;
 editingItems=manage?db.filter(a=>a.price&&quotes[a.id]):keys.map(k=>plan.parts[k]).filter(a=>a.price);
 const rows=editingItems.map(a=>{
  const ref=price(a,{});
  const unit=a.k==='ram'?a.size/2+'GB × 2，填两条总价':a.k==='ssd'?'按所示容量填单盘价':categories[a.k];
  return '<div class="costRow"><label for="cost-'+a.id+'">'+esc(a.name)+'<small>'+unit+' · 自动价 '+money(ref)+'</small></label>'+
   '<input type="text" class="input" inputmode="numeric" id="cost-'+a.id+'" value="'+(quotes[a.id]||'')+'" placeholder="'+ref+'" maxlength="5" autocomplete="off">'+
   btn('clearCost:'+a.id,'还原','','textbtn')+'</div>';
 }).join('');
 modal(manage?'管理自填报价':'自填价格',rows?
  '<p>填写人民币整数。留空使用自动价。自填价按型号保存在本机，刷新行情不会覆盖。</p><div id="costRows">'+rows+'</div>'+
  '<div class="costSummary"><strong id="costTotal" aria-live="polite"></strong><div class="actions">'+btn('close','取消','','outline')+
  btn('saveCosts:auto',manage?'保存':'保存并重新推荐','','soft')+(manage?'':btn('saveCosts:keep','保存并固定清单','','primary'))+'</div></div>':
  '<p>暂无自填价。在配置清单点击价格，或在硬件详情里填写报价。</p>',true);
 if(!rows)return;
 for(const input of document.querySelectorAll('#costRows input'))input.oninput=previewCosts;
 previewCosts();
 const input=$('#cost-'+(focus||editingItems[0].id));
 if(input){input.focus();input.select()}
}
function previewCosts(){
 const draft={...quotes};
 let total=0,error='';
 for(const a of editingItems){
  const el=$('#cost-'+a.id),value=el.value.trim();
  const bad=value!==''&&!/^[1-9]\d{0,4}$/.test(value);
  el.setAttribute('aria-invalid',String(bad));
  if(bad){error='请输入 1 至 99,999 元的整数，或留空还原';continue}
  if(value)draft[a.id]=Number(value);else delete draft[a.id];
  total+=price(a,draft);
 }
 $('#costTotal').textContent=error||(manageOnly?'保存后采用 '+Object.keys(draft).length+' 项自填价':'合计 '+money(total)+' · '+(total>budget?'超预算 ':'剩余 ')+money(Math.abs(total-budget))+(total>25000?'（超过预算上限，可保存后重新推荐）':''));
 const keep=$('[data-act="saveCosts:keep"]');
 if(keep){keep.disabled=!!error||total>25000;keep.textContent=total>budget&&total<=25000?'调至 '+money(total)+' 并固定清单':'保存并固定清单'}
 $('[data-act="saveCosts:auto"]').disabled=!!error;
 return error?null:{draft,total};
}
function saveCosts(keep){
 const result=previewCosts();
 if(!result||keep&&(manageOnly||result.total>25000))return;
 quotes=result.draft;
 if(keep){
  pins=Object.fromEntries(keys.map(k=>[k,plan.parts[k].id]));
  budget=Math.max(budget,result.total);
 }
 if(chosen&&price(byId[chosen],quotes)>budget)chosen='';
 index=null;dlg.close();update();
 if(persist())toast(keep?'自填价已保存，清单已固定':'自填价已保存，已重新计算');
}
