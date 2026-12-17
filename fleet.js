(()=>{const $=id=>document.getElementById(id);const words={ru:['Магазин','Купить','Назначить','Без линии','Парк','Линия','Нет средств','Скорость'],en:['Shop','Buy','Assign','No route','Fleet','Route','Insufficient funds','Speed'],uk:['Магазин','Купити','Призначити','Без лінії','Парк','Лінія','Недостатньо коштів','Швидкість'],cs:['Obchod','Koupit','Přiřadit','Bez linky','Vozový park','Linka','Nedostatek peněz','Rychlost'],pl:['Sklep','Kup','Przypisz','Bez linii','Flota','Linia','Brak środków','Prędkość'],es:['Tienda','Comprar','Asignar','Sin línea','Flota','Línea','Fondos insuficientes','Velocidad'],de:['Shop','Kaufen','Zuweisen','Ohne Linie','Fuhrpark','Linie','Nicht genügend Geld','Tempo'],zh:['商店','购买','分配','无线路','车队','线路','资金不足','速度']};const tr=i=>(words[lang]||words.en)[i];const models=window.metroCatalog;const extra={en:['All','Bus','Tram','Trolleybus','Metro','Used','Sell','Upgrade capacity','Depot spaces','No depot space','Service all'],ru:['Все','Автобусы','Трамваи','Троллейбусы','Метро','Подержанный','Продать','Увеличить вместимость','Места в депо','Нет места в депо','Обслужить все'],uk:['Усі','Автобуси','Трамваї','Тролейбуси','Метро','Вживаний','Продати','Збільшити місткість','Місця в депо','Немає місця','Обслужити всі'],cs:['Vše','Autobusy','Tramvaje','Trolejbusy','Metro','Ojeté','Prodat','Zvýšit kapacitu','Místa v depu','Depo je plné','Servis všech'],pl:['Wszystkie','Autobusy','Tramwaje','Trolejbusy','Metro','Używany','Sprzedaj','Zwiększ pojemność','Miejsca w zajezdni','Brak miejsca','Serwis wszystkich'],es:['Todos','Autobuses','Tranvías','Trolebuses','Metro','Usado','Vender','Aumentar capacidad','Plazas en depósito','Sin plazas','Revisar todos'],de:['Alle','Busse','Straßenbahnen','Obusse','U-Bahn','Gebraucht','Verkaufen','Kapazität erhöhen','Depotplätze','Kein Depotplatz','Alle warten'],zh:['全部','公交','有轨电车','无轨电车','地铁','二手','出售','提升容量','车库容量','车库已满','全部维护']};const ex=i=>(extra[lang]||extra.en)[i];let category=-1;const palette=['#e9ae42','#397fc5','#c93636','#eeeeee','#e88ab5','#8557b7','#41955a'];let fleet=[];try{fleet=JSON.parse(storage.getItem('metroFleet')||'[]')}catch{}fleet=Array.isArray(fleet)?fleet.filter(v=>v&&models[v.model]):[];const world=()=>{try{return JSON.parse(storage.getItem('metroWorld')||'{}')}catch{return {}}};let serial=metroFleetRules.migrate(fleet,storage.getItem('metroFleetSerial'));const save=()=>{storage.setItem('metroFleet',JSON.stringify(fleet));storage.setItem('metroFleetSerial',String(serial))};save();const labels={"ru":["Автопарк","На линии","Без линии","Критический износ","Нужен ремонт","Износ","Исправен","Ремонт","Интервал на конечной","Вместимость","Обслужить все","Нет депо","Недостаточно средств","Увеличить вместимость","Информация","Подтвердить продажу"],"en":["Fleet","In service","Unassigned","Critical wear","Repair needed","Wear","Good","Repair","Terminal wait","Capacity","Service all","No depot","Insufficient funds","Upgrade capacity","Details","Confirm sale"],"uk":["Автопарк","На лінії","Без лінії","Критичний знос","Потрібен ремонт","Знос","Справний","Ремонт","Очікування на кінцевій","Місткість","Обслужити всі","Немає депо","Недостатньо коштів","Збільшити місткість","Деталі","Підтвердити продаж"],"cs":["Vozový park","Na lince","Bez linky","Kritické opotřebení","Nutná oprava","Opotřebení","V pořádku","Opravit","Čekání na konečné","Kapacita","Servis všech","Chybí depo","Nedostatek peněz","Zvýšit kapacitu","Podrobnosti","Potvrdit prodej"],"pl":["Flota","Na linii","Bez linii","Krytyczne zużycie","Wymagana naprawa","Zużycie","Sprawny","Naprawa","Postój na pętli","Pojemność","Serwis wszystkich","Brak zajezdni","Brak środków","Zwiększ pojemność","Szczegóły","Potwierdź sprzedaż"],"es":["Flota","En línea","Sin línea","Desgaste crítico","Reparación necesaria","Desgaste","Buen estado","Reparar","Espera terminal","Capacidad","Revisar todos","Sin depósito","Fondos insuficientes","Ampliar capacidad","Detalles","Confirmar venta"],"de":["Fuhrpark","Im Einsatz","Ohne Linie","Kritischer Verschleiß","Reparatur nötig","Verschleiß","In Ordnung","Reparieren","Wartezeit Endstation","Kapazität","Alle warten","Kein Depot","Nicht genügend Geld","Kapazität erhöhen","Details","Verkauf bestätigen"],"zh":["车队","运营中","未分配","严重磨损","需要维修","磨损","正常","维修","终点站等待","容量","全部维护","没有车库","资金不足","提升容量","详情","确认出售"]};const serviceDue={ru:'Пора на обслуживание',en:'Service due',uk:'Потрібне обслуговування',cs:'Nutný servis',
    pl:'Czas na przegląd',es:'Mantenimiento pendiente',de:'Wartung fällig',zh:'需要保养'};
const depotAvailable=m=>Boolean(m&&metroDepots.has(s,m.kind));
const depotAction={ru:'Построить нужное депо',en:'Build matching depot',uk:'Побудувати потрібне депо',cs:'Postavit příslušné depo',
    pl:'Zbuduj odpowiednią zajezdnię',es:'Construir depósito compatible',de:'Passendes Depot bauen',zh:'建造对应车库'};
const fullMessage={ru:'Свободных мест в этом депо нет',en:'No free spaces for this type',uk:'Немає вільних місць у цьому депо',
    cs:'Pro tento typ nejsou volná místa',pl:'Brak miejsc dla tego typu',es:'Sin plazas para este tipo',
    de:'Keine freien Plätze für diesen Typ',zh:'该类型车库没有空位'};
const mileageText=v=>new Intl.NumberFormat(lang,{style:'unit',unit:'kilometer',maximumFractionDigits:1})
    .format(metroFleetRules.mileage(v)/1000);
const buildDepot=kind=>{
    $('shopPanel').close();
    if($('depotType'))$('depotType').value=kind;
    $('depotBuy').click();
};
const ft=i=>(labels[lang]||labels.en)[i];const livery=(v,m)=>/^#[0-9a-f]{6}$/i.test(v.color||'')?v.color:m.color;const fail=i=>{const el=$('fleetActionMessage');if(el)el.textContent=ft(i);else $('shopMessage').textContent=ft(i)};const svg=(m,c)=>'<svg viewBox="0 0 160 72" width="100%" xmlns="http://www.w3.org/2000/svg"><ellipse cx="80" cy="61" rx="66" ry="5" fill="#000" opacity=".3"/><path d="M12 25 L30 12 H137 L151 25 V51 H12Z" fill="'+c+'" stroke="#25313a" stroke-width="2"/><path d="M12 25 L30 12 H137 L151 25 H12" fill="#e9e4d7"/><path d="M18 29 H145 V42 H18Z" fill="#293d4d"/>'+[30,50,70,90,110,130].map(x=>'<path d="M'+x+' 29v13" stroke="#ddd" stroke-width="2"/>').join('')+'<path d="M13 44H150V48H13Z" fill="#eee5cf"/><circle cx="36" cy="54" r="8" fill="#20252a"/><circle cx="126" cy="54" r="8" fill="#20252a"/>'+(m.type==='tram'?'<path d="M65 12L85 1L105 12M76 1H95" stroke="#bbb" fill="none" stroke-width="2"/>':m.type==='trolley'?'<path d="M85 12L130 1M94 12L140 1" stroke="#bbb" stroke-width="2"/>':'')+'</svg>';function photo(card,i){const m=models[i],figure=document.createElement('figure');figure.className='vehiclePhoto';const img=document.createElement('img');img.alt=m.name;img.loading='lazy';const caption=document.createElement('figcaption');figure.append(img,caption);card.insertBefore(figure,card.firstChild.nextSibling);const observer=new IntersectionObserver(entries=>{if(!entries.some(e=>e.isIntersecting))return;observer.disconnect();window.metroPhotos.find(m.name).then(p=>{if(!p){figure.hidden=true;return}img.src=p.url;const link=document.createElement('a');link.href=p.page;link.target='_blank';link.rel='noopener';link.textContent=p.credit;caption.append(link);img.onerror=()=>figure.hidden=true}).catch(()=>figure.hidden=true)},{rootMargin:'150px'});observer.observe(figure)}function drawShop(){
    $('shopOpen').textContent=tr(0);
    $('shopTitle').textContent=tr(0);
    const cards=$('shopCards');
    cards.replaceChildren();
    const filters=$('shopFilter');
    filters.replaceChildren(...Array.from({length:5},(_,i)=>new Option(ex(i),i-1)));
    filters.value=category;
    filters.setAttribute('aria-label',ex(0));
    filters.onchange=()=>{category=+filters.value;drawShop()};
    const total=metroDepots.capacity(s);
    const spaces=metroStops.kinds.map(kind=>metroDepots.spaces(s,fleet,kind));
    $('depotSpaces').textContent=ex(8)+' · '+(category===-1
        ? fleet.length+' / '+total : spaces[category].used+' / '+spaces[category].capacity);
    models.forEach((m,i)=>{
        if(category!==-1&&category!==m.kind)return;
        if(m.year>Number(storage.getItem('metroEra')||2026))return;
        const card=document.createElement('article');
        card.className='vehicleCard';
        card.dataset.kind=m.kind;
        card.dataset.model=i;
        const pic=document.createElement('div');
        pic.className='vehiclePreview';
        pic.innerHTML=svg(m,m.color);
        const name=document.createElement('strong');
        name.textContent=m.name+' · '+m.year;
        const select=document.createElement('select');
        select.className='vehiclePaint';
        palette.forEach(c=>{
            const o=new Option(c,c);
            o.style.background=c;
            select.append(o);
        });
        select.value=m.color;
        select.onchange=()=>pic.innerHTML=svg(m,select.value);
        const info=document.createElement('small');
        info.textContent=m.cap+' pax · '+m.speed+' km/h · '+metroFinance.crewRateLabel(m);
        const buttons=document.createElement('div');
        buttons.className='shopPurchaseActions';
        const availability=document.createElement('small');
        availability.className='shopAvailability';
        const hasDepot=depotAvailable(m);
        const free=spaces[m.kind].free;
        if(!hasDepot){
            availability.textContent=ft(11)+' · '+metroStops.name(m.kind);
            const build=document.createElement('button');
            build.textContent=depotAction[lang]||depotAction.en;
            build.onclick=()=>buildDepot(m.kind);
            buttons.append(build);
        }else if(!free){
            availability.textContent=fullMessage[lang]||fullMessage.en;
        }
        for(const secondhand of [false,true]){
            const price=Math.round(m.price*(secondhand?.55:1));
            const purchase=document.createElement('button');
            purchase.textContent=(secondhand?ex(5):tr(1))+' · '+money(price);
            purchase.disabled=!free;
            purchase.onclick=()=>{
                if(!metroDepots.spaces(s,fleet,m.kind).free){$('shopMessage').textContent=ex(9);return}
                if(s.cash<price){$('shopMessage').textContent=tr(6);return}
                s.cash-=price;
                s[m.type]=(s[m.type]||0)+1;
                fleet.push({number:++serial,model:i,color:select.value,route:-1,condition:secondhand?65:100,
                    odometer:secondhand?150_000_000:0,lastServiceAt:0,interval:0,upgrade:0});
                $('shopMessage').textContent='';
                save();render();shop();
                document.dispatchEvent(new CustomEvent('fleetPurchased',{detail:{number:serial,name:m.name}}));
            };
            buttons.append(purchase);
        }
        card.append(pic,name,info,select,buttons);
        if(availability.textContent)card.append(availability);
        photo(card,i);
        cards.append(card);
    });
}
function drawFleet(){const list=$('fleetList');list.replaceChildren();const w=world();fleet.forEach((v,i)=>{const m=models[v.model];if(!m)return;const row=document.createElement('div');row.className='fleetRow';row.dataset.kind=m.kind;row.dataset.model=v.model;row.dataset.color=livery(v,m);row.dataset.name=m.name.toLowerCase();row.dataset.number=v.number;row.dataset.condition=metroFleetRules.condition(v);row.dataset.status=metroFleetRules.status(v);row.dataset.upgraded=v.upgrade?'1':'0';const label=document.createElement('span');label.textContent=m.name;const meta=document.createElement('div');meta.className='fleetMeta';const route=document.createElement('b');route.className='fleetRouteBadge';const r=w.routes?.[v.route];const assigned=r&&!r.deleted&&r.type===m.kind;route.textContent=assigned?(r.number||tr(5)+' '+(v.route+1)):ft(2);if(assigned&&/^#[0-9a-f]{6}$/i.test(r.color||''))route.style.background=r.color;const number=document.createElement('small');number.textContent='№'+String(v.number).padStart(3,'0');meta.append(route,number);const sel=document.createElement('select');const o=document.createElement('option');o.value=-1;o.textContent=tr(3);sel.append(o);(w.routes||[]).forEach((r,j)=>{if(r.deleted||r.type!==m.kind)return;const opt=document.createElement('option');opt.value=j;opt.textContent=r.number||tr(5)+' '+(j+1);sel.append(opt)});sel.value=assigned?String(v.route):'-1';sel.setAttribute('aria-label',tr(2));sel.className='fleetAssign';sel.disabled=Boolean(v.serviceJob||v.coverFor||v.reserve);sel.onchange=()=>{v.route=+sel.value;removeMarker(v.number);save();shop();};const condition=document.createElement('small');condition.className='fleetCondition';const stateIndex={critical:3,repair:4,worn:5,good:6}[row.dataset.status];const workshop=metroWorkshop.labelsFor();condition.textContent=v.serviceJob?.finish?workshop[3]+' '+metroWorkshop.dueAt(v.serviceJob):v.serviceJob?workshop[2]:(stateIndex===undefined?(serviceDue[lang]||serviceDue.en):ft(stateIndex))+' · '+Math.round(metroFleetRules.condition(v))+'%';const repair=document.createElement('button');const repairCost=metroFleetRules.repairCost(v,m);repair.textContent=ft(7)+' · '+money(repairCost);repair.className='fleetRepair';repair.disabled=!depotAvailable(m)||repairCost===0||Boolean(v.serviceJob||v.coverFor);repair.title=!depotAvailable(m)?ft(11)+' · '+metroStops.name(m.kind):repair.textContent;
const reserve=document.createElement('label');reserve.className='reserveToggle';
const reserveCheck=document.createElement('input');reserveCheck.type='checkbox';reserveCheck.checked=Boolean(v.reserve);
reserveCheck.disabled=v.route>=0||Boolean(v.serviceJob||v.coverFor);
reserveCheck.onchange=()=>{v.reserve=reserveCheck.checked;save();shop()};
reserve.append(reserveCheck,document.createTextNode(v.coverFor?workshop[4]+' №'+v.coverFor:workshop[0]));
const night=document.createElement('button');night.className='fleetNightRepair';
night.textContent=workshop[1]+' · '+money(repairCost);night.title=workshop[5];night.disabled=repair.disabled;
repair.onclick=()=>bookService(v,false);night.onclick=()=>bookService(v,true);const interval=document.createElement('select');for(const n of [0,30,60,120,300]){const opt=document.createElement('option');opt.value=n;opt.textContent=ft(8)+' · '+n+' s';interval.append(opt)}interval.value=v.interval||0;interval.className='fleetInterval';interval.setAttribute('aria-label',ft(8));interval.onchange=()=>{v.interval=+interval.value;const state=markers.get(v.number);if(state)state.terminalWait=v.interval;save()};const sell=document.createElement('button');const resale=Math.round(m.price*.5*(v.condition??100)/100);sell.className='fleetSell';sell.textContent=ex(6)+' · '+money(resale);sell.disabled=Boolean(v.serviceJob||v.coverFor);sell.onclick=()=>{if(sell.disabled||!confirm(ft(15)+'? '+sell.textContent))return;s.cash+=resale;s[m.type]=Math.max(0,(s[m.type]||0)-1);fleet.splice(i,1);removeMarker(v.number);save();render();shop()};const upgrade=document.createElement('button');const upgradeCost=Math.round(m.price*.12);upgrade.className='fleetUpgrade';upgrade.textContent=ft(13)+' +20% · '+money(upgradeCost);upgrade.disabled=!!v.upgrade||!depotAvailable(m);upgrade.onclick=()=>{if(!depotAvailable(m))return fail(11);if(s.cash<upgradeCost)return fail(12);s.cash-=upgradeCost;v.upgrade=1;save();render();shop()};const picture=document.createElement('div');picture.className='fleetPicture vehiclePreview';picture.innerHTML=svg(m,livery(v,m));const bar=document.createElement('progress');bar.max=100;bar.value=metroFleetRules.condition(v);bar.setAttribute('aria-label',condition.textContent);const details=document.createElement('details');details.className='fleetDetails';const summary=document.createElement('summary');summary.textContent=ft(14);const cap=document.createElement('small');cap.textContent=ft(9)+': '+Math.floor(m.cap*(v.upgrade?1.2:1));const mileage=document.createElement('small');mileage.textContent=mileageText(v);
details.append(summary,cap,mileage,sel,reserve,interval,repair,night,upgrade,sell);photo(details,v.model);row.append(picture,label,meta,condition,bar,details);list.append(row)})}const shopPanel=$('shopPanel');
function shop(){if(shopPanel.open)drawShop();drawFleet()}
function bookService(v,night){
    const m=models[v.model];
    if(v.serviceJob||v.coverFor)return;
    if(!depotAvailable(m))return fail(11);
    const cost=metroFleetRules.repairCost(v,m);
    if(!cost)return;
    if(s.cash<cost)return fail(12);
    s.cash-=cost;
    metroWorkshop.book(v,night);
    save();render();shop();
}
const serviceTargets=tab=>fleet.filter(v=>!v.serviceJob&&!v.coverFor&&metroFleetRules.match(v,tab)&&depotAvailable(models[v.model]));
const costFor=targets=>targets.reduce((sum,v)=>sum+metroFleetRules.repairCost(v,models[v.model]),0);
window.metroFleetData={
    snapshot:()=>fleet.map(v=>({...v})),refresh:shop,
    service(tab){
        const targets=serviceTargets(tab);
        const cost=costFor(targets);
        if(!cost)return;
        if(s.cash<cost)return fail(12);
        if(!confirm(ft(10)+' · '+money(cost)))return;
        s.cash-=cost;
        targets.forEach(v=>metroWorkshop.book(v,false));
        save();render();shop();
    },
    cost:tab=>costFor(serviceTargets(tab))
};
$('shopOpen').onclick=()=>{
    if(shopPanel.open)return;
    $('shopMessage').textContent='';
    shopPanel.hidden=false;
    shopPanel.showModal();
    drawShop();
};
$('shopClose').onclick=()=>shopPanel.close();
shopPanel.addEventListener('close',()=>{if(!shopPanel.open)shopPanel.hidden=true});
$('lang').addEventListener('change',shop);
document.addEventListener('routesChanged',shop);
document.addEventListener('currencyChanged',shop);
document.addEventListener('fleetRefresh',shop);
document.addEventListener('depotBuilt',shop);
document.addEventListener('lineRemoved',e=>{
    for(const v of fleet)if(v.route===e.detail)v.route=-1;
    save();shop();
});
const markers=new Map();
const restored=s.fleetRuntime||{};
delete s.fleetRuntime;
function runtimeSnapshot(){
    return Object.fromEntries([...markers].map(([number,run])=>{
        const {routeIndex,revision,pos,dir,velocity,wait,terminal,onboard}=run;
        return [number,{routeIndex,revision,pos,dir,velocity,wait,terminal,onboard}];
    }));
}
function removeMarker(number,returnPassengers=true){
    const state=markers.get(number);
    if(returnPassengers&&state?.onboard?.length){
        const nearest=[...state.stopTargets].reduce((best,[id,positions])=>{
            const distance=Math.min(...positions.map(at=>Math.abs(at-state.pos)));
            return distance<best.distance?{id,distance}:best;
        },{distance:Infinity});
        if(nearest.id!=null)window.metroPassengers?.unload(state,nearest.id);
    }
    state?.marker.remove();
    state?.dispatch.forEach(slot=>slot.queue.delete(number));
    markers.delete(number);
    window.metroVehicleMap?.remove(number);
}
let mileageDirty=false;
function saveMileage(){
    if(!mileageDirty||storage.getItem('metroStart')==='1')return;
    save();
    mileageDirty=false;
}
window.addEventListener('pagehide',saveMileage);
setInterval(saveMileage,5000);
$('day').addEventListener('click',()=>{
    saveMileage();
    if(shopPanel.open||!$('fleetPanel').hidden)shop();
});
shop();
if(!map)return;
let snapshot=world(),lastRead=0,simTime=0;
const geometries=new Map();
document.addEventListener('lineServiceChanged',()=>{snapshot=world()});
document.addEventListener('routesChanged',()=>{
    snapshot=world();
    for(const [index,cached] of geometries){
        const route=snapshot.routes?.[index];
        if(!route||route.deleted||(route.revision||0)!==cached.revision)geometries.delete(index);
    }
});

const speedLimit=(m,condition)=>m.speed*(.6+.4*condition/100)*metroWeather.speed(m.kind)/3.6;
const secondsPerMinute=metroMotion.secondsPerGameMinute;
const plans=new Map();
function estimate(cached,max,wait){
    const key=max+':'+wait;
    if(!cached.cycles.has(key)){
        if(cached.cycles.size>=32)cached.cycles.clear();
        cached.cycles.set(key,metroMotion.cycleTime(cached.geometry,max,wait));
    }
    return cached.cycles.get(key);
}
function depart(state, terminal, time, interval, number){
    const slot=state.dispatch[terminal];
    if(interval>0){
        slot.queue.add(number);
        if(slot.queue.values().next().value!==number||time<slot.last+interval)return false;
    }
    slot.queue.delete(number);
    slot.last=time;
    return true;
}
function departureDelay(state,end,elapsed,interval,number){
    const slot=state.dispatch[end];
    const line=[...slot.queue];
    const position=line.indexOf(number);
    const ahead=position>=0?position:line.length;
    return Math.max(0,slot.last+interval-simTime-elapsed) + ahead*interval;
}
window.metroFleetLive={
    runtimeSnapshot,
    headway(index,automatic=false){
        const plan=plans.get(index);
        return (automatic&&!plan?.automatic)?0:plan?.seconds||0;
    },
    arrivals(stopId){
        const results=new Map();
        for(const [number,state] of markers){
            const targets=state.stopTargets.get(stopId);
            if(!targets?.length)continue;
            const interval=(plans.get(state.routeIndex)?.seconds||0)/60;
            const delay=(end,elapsed)=>departureDelay(state,end,elapsed/secondsPerMinute,interval,number)*secondsPerMinute;
            const seconds=metroMotion.eta(state,state.geometry,targets,state.maxSpeed,delay);
            const departure=seconds===0&&state.terminal!=null?state.wait+delay(state.terminal,state.wait):null;
            const candidate={route:state.routeIndex,seconds:seconds*60/secondsPerMinute,number,
                departure:departure===null?null:departure*60/secondsPerMinute};
            const previous=results.get(state.routeIndex);
            if(Number.isFinite(seconds)&&(!previous||candidate.seconds<previous.seconds||
                candidate.seconds===previous.seconds&&(candidate.departure??0)<(previous.departure??0))){
                results.set(state.routeIndex,candidate);
            }
        }
        return [...results.values()];
    },
    vehicle(number){
        const state=markers.get(number);
        if(!state?.lastPoint)return null;
        return {number,model:state.model,route:state.routeIndex,point:state.lastPoint,
            onboard:state.onboard?.length||0,capacity:state.capacity,speed:state.speed||0,mileage:metroFleetRules.mileage(state.vehicle)};
    },
    nearest(pixel,maxDistance=15){
        let number=null,best=maxDistance;
        for(const [id,state] of markers){
            if(!state.lastPoint)continue;
            const point=map.project(state.lastPoint);
            const distance=Math.hypot(point.x-pixel.x,point.y-pixel.y);
            if(distance<best){number=id;best=distance}
        }
        return number;
    }
};

window.metroFleetLive.advance=(now,elapsed)=>{
    if(now-lastRead>1000){snapshot=world();lastRead=now}
    const active=new Set();
    const startTime=simTime;
    simTime+=elapsed;
    const minute=metroService.clock();
    const groups=new Map();
    const inService=[];
    let changed=false;
    const time=metroWorkshop.now();
    const finished=[];
    for(const v of fleet){
        const job=v.serviceJob,state=markers.get(v.number);
        if(job?.finish&&time>=job.finish){
            metroWorkshop.finish(v,fleet);
            finished.push(v);
            changed=true;
        }else if(job&&!job.finish&&time>=job.start&&(!state||state.terminal!=null||metroFleetRules.condition(v)<20)){
            removeMarker(v.number);
            metroWorkshop.begin(v,fleet,time);
            changed=true;
        }else if(v.returnToReserve&&(!state||state.terminal!=null||metroFleetRules.condition(v)<20)){
            removeMarker(v.number);
            v.route=-1;
            delete v.returnToReserve;
            delete v.coverFor;
            changed=true;
        }
    }
    for(const v of fleet){
        const m=models[v.model],r=snapshot.routes?.[v.route];
        const condition=metroFleetRules.condition(v);
        if(!m||!r||r.deleted||r.type!==m.kind||condition<20||metroWorkshop.unavailable(v))continue;
        if(!r.path&&r.type!==3)continue;
        const revision=r.revision||0;
        let cached=geometries.get(v.route);
        if(!cached||cached.revision!==revision){
            const ids=r.ids||[];
            const stops=ids.map(id=>snapshot.stops?.[id]);
            const geometry=metroMotion.build(r.path||stops.filter(Boolean),stops,metroRail.dist);
            const stopTargets=new Map(),targetStops=new Map();
            geometry?.stopPositions.forEach((at,index)=>{
                if(at===null)return;
                const id=ids[index];
                if(!stopTargets.has(id))stopTargets.set(id,[]);
                if(!targetStops.has(at))targetStops.set(at,[]);
                stopTargets.get(id).push(at);
                if(!targetStops.get(at).includes(id))targetStops.get(at).push(id);
            });
            cached={revision,geometry,stopTargets,targetStops,cycles:new Map(),dispatch:[0,1].map(()=>({last:-Infinity,queue:new Set()}))};
            geometries.set(v.route,cached);
        }
        if(!cached.geometry)continue;
        const max=speedLimit(m,condition);
        inService.push({v,m,r,cached,max});
        if(!groups.has(v.route))groups.set(v.route,{route:r,cycles:[]});
        if(r.service?.auto===true)groups.get(v.route).cycles.push(estimate(cached,max,Math.max(0,Number(v.interval)||0)));
    }
    plans.clear();
    for(const [index,{route,cycles}] of groups){
        const queue=route.service?.auto===true?(route.ids||[]).reduce((max,id)=>Math.max(max,s.liveQueues?.[id]||0),0):0;
        const auto=metroService.automatic(cycles,minute,queue);
        plans.set(index,{seconds:metroService.headway(route,minute,auto),automatic:route.service?.auto===true});
    }
    let conditionChanged=false;
    for(const {v,m,r,cached,max} of inService){
        const g=cached.geometry;
        active.add(v.number);
        let state=markers.get(v.number);
        if(!state||state.geometry!==g){
            removeMarker(v.number);
            const el=document.createElement('div');
            el.className='movingVehicle';
            el.style.width='30px';
            el.innerHTML=svg(m,livery(v,m));
            const marker=new maplibregl.Marker({element:el,rotationAlignment:'map',pitchAlignment:'map'})
                .setLngLat(g.p[0]).addTo(map);
            const wait=Math.max(0,Number(v.interval)||0);
            state={marker,vehicle:v,geometry:g,model:v.model,routeIndex:v.route,revision:cached.revision,stopTargets:cached.stopTargets,
                dispatch:cached.dispatch,pos:0,dir:1,velocity:0,wait:2+wait,terminal:0,
                terminalWait:wait,angle:null};
            const saved=restored[v.number];
            if(saved?.routeIndex===v.route&&saved.revision===cached.revision){
                state.pos=Math.max(0,Math.min(g.total,saved.pos||0));
                state.dir=saved.dir===-1?-1:1;
                state.velocity=Math.max(0,saved.velocity||0);
                state.wait=Math.max(0,saved.wait||0);
                state.terminal=saved.terminal===0||saved.terminal===1?saved.terminal:null;
                state.onboard=(saved.onboard||[]).filter(person=>cached.stopTargets.has(person.next)&&snapshot.stops?.[person.dest]);
            }
            delete restored[v.number];
            state.serveStop=(target,boarding)=>{
                for(const stop of cached.targetStops.get(target)||[]){
                    const upcoming=[];
                    for(const [id,positions] of cached.stopTargets){
                        if(boarding&&id!==stop&&positions.some(at=>(at-target)*state.dir>.0001))upcoming.push(id);
                    }
                    window.metroPassengers?.arrive(state,v.model,stop,v.upgrade,upcoming,v.route);
                }
            };
            state.onArrival=target=>state.serveStop(target,state.terminal==null);
            markers.set(v.number,state);
        }
        state.maxSpeed=max;
        state.capacity=Math.floor(m.cap*(v.upgrade?1.2:1));
        const interval=plans.get(v.route).seconds/60;
        const distance=metroMotion.step(state,g,elapsed*secondsPerMinute,state.maxSpeed,(end,offset)=>{
            if(!depart(state,end,startTime+offset/secondsPerMinute,interval,v.number))return false;
            state.serveStop(state.pos,true);
            return true;
        });
        if(distance>0){
            const status=metroFleetRules.status(v);
            metroFleetRules.drive(v,m,distance);
            conditionChanged ||= metroFleetRules.status(v)!==status;
            mileageDirty=true;
        }
        if(elapsed>0)window.metroFinance?.drive(v,distance,elapsed);
    }
    for(const number of markers.keys())if(!active.has(number))removeMarker(number);
    if(changed){
        save();render();shop();
        for(const v of finished)document.dispatchEvent(new CustomEvent('fleetRepaired',{detail:{name:models[v.model].name,number:v.number}}));
    }
    if(conditionChanged){
        saveMileage();
        if(!$('fleetPanel').hidden)document.dispatchEvent(new Event('fleetRefresh'));
        document.dispatchEvent(new Event('fleetConditionChanged'));
    }
};

window.metroFleetLive.draw=(dt,running)=>{
    for(const [number,state] of markers){
        const v=state.vehicle,m=models[v.model];
        state.speed=running?state.velocity*3.6:0;
        const {point,angle}=metroMotion.sample(state.geometry,state.pos,state.dir);
        if(state.angle===null)state.angle=angle;
        else if(running){
            const delta=((angle-state.angle+540)%360+360)%360-180;
            state.angle+=delta*Math.min(1,dt*12);
        }
        const element=state.marker.getElement();
        window.metroVehicleMap?.set(number,point,state.angle,v.model,livery(v,m),element);
        const rotation=element.firstElementChild?.classList.contains('vehicleMapSprite')?state.angle:state.angle-90;
        if(state.lastPoint?.[0]!==point[0]||state.lastPoint?.[1]!==point[1]){
            state.marker.setLngLat(point);
            state.lastPoint=point;
        }
        if(state.lastRotation!==rotation){
            state.marker.setRotation(rotation);
            state.lastRotation=rotation;
        }
        const title=m.name+' · '+(state.onboard?.length||0)+' / '+state.capacity;
        if(element.title!==title)element.title=title;
    }
};
})();
