// Presentation only. Callers must supply Central acknowledgement for server states.
export function moneyStatusState({status,centralAcknowledged=false,offlineQueued=false}={}){
  if(offlineQueued)return 'queued';
  if(status==='confirmed'&&centralAcknowledged)return 'confirmed';
  if(status==='reserved'&&centralAcknowledged)return 'reserved';
  if(['requested','interested','contacted','interview','selected','confirmed','reserved'].includes(status))return 'requested';
  return null;
}
export function pickupOperatorName(record){
  const value=record?.heldForPickupBy??record?.pickupOperator?.name;
  const name=typeof value==='string'?value:typeof value?.name==='string'?value.name:'';
  return name.trim()||null;
}
export function moneyStatusMarkup(source,{t,esc}){
  const state=moneyStatusState(source);
  if(!state)return '';
  const label={requested:t('Requested'),reserved:t('Reserved'),confirmed:t('Confirmed'),queued:t('Queued on this phone')}[state];
  const operator=source.kind==='shop'&&state==='reserved'?pickupOperatorName(source.record):null;
  const operatorLine=source.kind==='shop'&&state==='reserved'
    ?`<small class="money-honesty-operator">${operator?`${esc(t('Held for pickup by'))} <strong>${esc(operator)}</strong>`:esc(t(source.record?.source==='niasave'?'Pickup operator not yet assigned':'We do not have a name for who hands you the bag.'))}</small>`
    :'';
  return `<span class="money-honesty-wrap"><span class="money-honesty-chip" data-money-state="${state}" role="status">${esc(label)}</span>${moneyStepsMarkup(state,{t,esc})}${operatorLine}</span>`;
}
// Show the work: each step the Member's request has really passed, from the same derived state.
// Never adds a step that has not happened; queued requests show no Central step as done.
export function moneyStepsMarkup(state,{t,esc}){
  if(state==='queued')return '';
  const order=['requested','reserved','confirmed'];
  const at=order.indexOf(state);
  if(at<0)return '';
  const words={requested:t('Requested'),reserved:t('Reserved'),confirmed:t('Confirmed')};
  return `<ol class="money-steps" aria-hidden="true">${order.map((step,i)=>`<li data-step="${i<at?'done':i===at?'now':'next'}">${esc(words[step])}</li>`).join('')}</ol>`;
}
