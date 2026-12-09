(() => {
    const tiers = [
        {slots:12, price:0, repair:1, maintenance:.85, wear:.35, upkeep:1000},
        {slots:18, price:1250000, repair:.94, maintenance:.82, wear:.31, upkeep:1800},
        {slots:24, price:2400000, repair:.87, maintenance:.79, wear:.27, upkeep:2900},
        {slots:32, price:4000000, repair:.79, maintenance:.75, wear:.23, upkeep:4300},
        {slots:42, price:6500000, repair:.70, maintenance:.70, wear:.18, upkeep:6000}
    ];
    const fallback = {repair:1, maintenance:1.15, wear:.8};
    const locations = state => Array.isArray(state.depotPositions) ? state.depotPositions : [];
    function levels(state) {
        const saved=Array.isArray(state.depotLevels)?state.depotLevels:[];
        const count=Math.max(Math.floor(Number(state.depots)||0),locations(state).length,saved.length);
        return Array.from({length:count},(_,i)=>Number.isInteger(saved[i])&&tiers[saved[i]-1]?saved[i]:1);
    }
    function types(state,owned=levels(state)){
        return owned.map((_,i)=>metroStops.kinds.includes(state.depotKinds?.[i])?state.depotKinds[i]:null);
    }
    function stats(state,kind){
        const owned=levels(state), kinds=types(state,owned);
        let capacity=0, upkeep=0, best=0;
        for(const [i,level] of owned.entries()){
            const entry=tiers[level-1];
            upkeep+=entry.upkeep;
            if(kind!==undefined&&kinds[i]!==null&&kinds[i]!==kind)continue;
            capacity+=entry.slots;
            best=Math.max(best,level);
        }
        const effects=best?tiers[best-1]:fallback;
        return {capacity,upkeep,repair:effects.repair,maintenance:effects.maintenance,wear:effects.wear};
    }
    function spaces(state,fleet,kind){
        const owned=levels(state), kinds=types(state,owned);
        const slots=[0,0,0,0], used=[0,0,0,0];
        let shared=0;
        owned.forEach((level,i)=>{
            const size=tiers[level-1].slots;
            if(kinds[i]===null)shared+=size;
            else slots[kinds[i]]+=size;
        });
        for(const vehicle of fleet){
            const type=window.metroCatalog[vehicle.model]?.kind;
            if(type!==undefined)used[type]++;
        }
        const occupiedElsewhere=used.reduce((n,count,i)=>i===kind?n:n+Math.max(0,count-slots[i]),0);
        const capacity=slots[kind]+Math.max(0,shared-occupiedElsewhere);
        return {used:used[kind],capacity,free:Math.max(0,capacity-used[kind])};
    }
    function add(state,point,kind){
        const owned=levels(state),kinds=types(state,owned);
        const positions=[...locations(state)];
        // Legacy depots with no recorded position follow positioned depots in the list.
        owned.splice(positions.length,0,1);
        kinds.splice(positions.length,0,kind);
        positions.push(point);
        state.depotPositions=positions;
        state.depotLevels=owned;
        state.depotKinds=kinds;
        state.depots=owned.length;
    }
    function remove(state,index){
        const positions=[...locations(state)];
        if(!positions[index])return false;
        const owned=levels(state),kinds=types(state,owned);
        positions.splice(index,1);
        owned.splice(index,1);
        kinds.splice(index,1);
        state.depotPositions=positions;
        state.depotLevels=owned;
        state.depotKinds=kinds;
        state.depots=owned.length;
        return true;
    }
    function upgrade(state,index){
        const owned=levels(state);
        const next=tiers[owned[index]];
        if(!next||state.cash<next.price)return false;
        state.cash-=next.price;
        owned[index]++;
        state.depotLevels=owned;
        state.depots=owned.length;
        return true;
    }

    const words={
        ru:['Мест в парке','Депо','Уровень','мест','Улучшить','Максимальный уровень','Скидка на ремонт','Улучшения снижают износ и стоимость обслуживания парка. Для ремонта используется лучшее депо.','Выберите вид транспорта и постройте депо для покупки и ремонта машин.','Недостаточно средств','Содержание в день'],
        en:['Fleet spaces','Depot','Level','spaces','Upgrade','Maximum level','Repair discount','Upgrades reduce fleet wear and maintenance costs. Repairs use your best-equipped depot.','Choose a transport type and build a depot to buy and repair its vehicles.','Insufficient funds','Daily upkeep'],
        uk:['Місць у парку','Депо','Рівень','місць','Поліпшити','Максимальний рівень','Знижка на ремонт','Поліпшення зменшують знос і витрати на обслуговування. Ремонт виконує найкраще депо.','Побудуйте депо для розширення й ремонту парку.','Недостатньо коштів','Утримання за день'],
        cs:['Místa ve vozovém parku','Depo','Úroveň','míst','Vylepšit','Maximální úroveň','Sleva na opravy','Vylepšení snižují opotřebení a náklady na údržbu. Opravy probíhají v nejlepším depu.','Postavte depo pro rozšíření a opravy vozového parku.','Nedostatek peněz','Denní provoz'],
        pl:['Miejsca we flocie','Zajezdnia','Poziom','miejsc','Ulepsz','Maksymalny poziom','Zniżka na naprawy','Ulepszenia zmniejszają zużycie i koszty serwisu. Naprawy prowadzi najlepsza zajezdnia.','Zbuduj zajezdnię, aby rozbudować i naprawiać flotę.','Brak środków','Utrzymanie dziennie'],
        es:['Plazas de flota','Depósito','Nivel','plazas','Mejorar','Nivel máximo','Descuento en reparaciones','Las mejoras reducen el desgaste y el mantenimiento. Las reparaciones se realizan en tu mejor depósito.','Construye un depósito para ampliar y reparar la flota.','Fondos insuficientes','Mantenimiento diario'],
        de:['Stellplätze','Depot','Stufe','Plätze','Ausbauen','Höchste Stufe','Reparaturrabatt','Ausbauten senken Verschleiß und Wartungskosten. Reparaturen erfolgen im besten Depot.','Baue ein Depot, um die Flotte zu erweitern und zu reparieren.','Nicht genügend Geld','Unterhalt pro Tag'],
        zh:['车队容量','车库','等级','个车位','升级','最高等级','维修折扣','升级降低磨损和维护费。维修在等级最高的车库进行。','建造车库以扩大车队并维修车辆。','资金不足','每日维护费']
    };
    const universal={
        ru:'Универсальное депо',en:'Shared depot',uk:'Універсальне депо',cs:'Společné depo',
        pl:'Wspólna zajezdnia',es:'Depósito compartido',de:'Gemeinsames Depot',zh:'通用车库'
    };
    const name=kind=>kind==null?universal[lang]||universal.en:(words[lang]||words.en)[1]+' · '+metroStops.name(kind);
    function options(select){
        const current=select.value;
        select.replaceChildren(...metroStops.kinds.map(kind=>new Option(name(kind),kind)));
        if(metroStops.kinds.includes(Number(current)))select.value=current||'0';
    }
    function panel(root) {
        const l=words[lang]||words.en;
        const owned=levels(s),kinds=types(s,owned),total=stats(s),fleet=window.metroFleetData?.snapshot().length||0;
        const summary=document.createElement('p');
        summary.textContent=l[0]+' '+fleet+' / '+total.capacity;
        const guide=document.createElement('small');
        guide.textContent=l[owned.length?7:8];
        root.replaceChildren(summary,guide);
        for(const [index,level] of owned.entries()){
            const current=tiers[level-1],next=tiers[level];
            const card=document.createElement('section');
            card.className='depotUpgradeCard';
            const title=document.createElement('strong');
            title.textContent=name(kinds[index])+' · '+(index+1)+' · '+l[2]+' '+level+'/'+tiers.length;
            const info=document.createElement('small');
            info.textContent=current.slots+' '+l[3]+' · '+l[6]+' '+Math.round((1-current.repair)*100)+'%';
            const upkeep=document.createElement('small');
            upkeep.textContent=l[10]+' · '+money(current.upkeep);
            const action=document.createElement('button');
            action.type='button';
            action.dataset.depotUpgrade=index;
            action.textContent=next?l[4]+' · '+money(next.price)+' · '+next.slots+' '+l[3]:l[5];
            action.disabled=!next||s.cash<next.price;
            if(next&&s.cash<next.price)action.title=l[9];
            action.onclick=()=>{
                if(!upgrade(s,index))return;
                render();
                panel(root);
                document.dispatchEvent(new Event('fleetRefresh'));
                document.dispatchEvent(new Event('depotUpgraded'));
            };
            card.append(title,info,upkeep,action);
            root.append(card);
        }
    }

    s.depotLevels=levels(s);
    s.depotKinds=types(s,s.depotLevels);
    s.depots=s.depotLevels.length;
    const capacity=state=>stats(state).capacity;
    const has=(state,kind)=>stats(state,kind).capacity>0;
    window.metroDepots={capacity,stats,spaces,has,name,options,add,remove,upgrade,panel};
})();
