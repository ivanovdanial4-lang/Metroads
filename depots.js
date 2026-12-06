(() => {
    const tiers = [
        {slots:12, price:0, repair:1, maintenance:.85, wear:.35, upkeep:1000},
        {slots:18, price:1250000, repair:.94, maintenance:.82, wear:.31, upkeep:1800},
        {slots:24, price:2400000, repair:.87, maintenance:.79, wear:.27, upkeep:2900},
        {slots:32, price:4000000, repair:.79, maintenance:.75, wear:.23, upkeep:4300},
        {slots:42, price:6500000, repair:.70, maintenance:.70, wear:.18, upkeep:6000}
    ];
    const fallback = {slots:4, repair:1, maintenance:1.15, wear:.8, upkeep:0};
    const locations = state => Array.isArray(state.depotPositions) ? state.depotPositions : [];
    function levels(state) {
        const saved=Array.isArray(state.depotLevels)?state.depotLevels:[];
        const count=Math.max(Math.floor(Number(state.depots)||0),locations(state).length,saved.length);
        return Array.from({length:count},(_,i)=>Number.isInteger(saved[i])&&tiers[saved[i]-1]?saved[i]:1);
    }
    function stats(state) {
        const owned=levels(state);
        let capacity=0, upkeep=0, best=0;
        for(const level of owned){
            const entry=tiers[level-1];
            capacity+=entry.slots;
            upkeep+=entry.upkeep;
            best=Math.max(best,level);
        }
        const effects=best?tiers[best-1]:fallback;
        return {capacity:capacity||fallback.slots,upkeep,repair:effects.repair,
            maintenance:effects.maintenance,wear:effects.wear};
    }
    function add(state,point){
        const owned=levels(state);
        const positions=[...locations(state)];
        // Legacy depots with no recorded position follow positioned depots in the list.
        owned.splice(positions.length,0,1);
        positions.push(point);
        state.depotPositions=positions;
        state.depotLevels=owned;
        state.depots=owned.length;
    }
    function remove(state,index){
        const positions=[...locations(state)];
        if(!positions[index])return false;
        const owned=levels(state);
        positions.splice(index,1);
        owned.splice(index,1);
        state.depotPositions=positions;
        state.depotLevels=owned;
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
        ru:['Мест в парке','Депо','Уровень','мест','Улучшить','Максимальный уровень','Скидка на ремонт','Улучшения снижают износ и стоимость обслуживания парка. Для ремонта используется лучшее депо.','Постройте депо, чтобы увеличить парк и ремонтировать транспорт.','Недостаточно средств','Содержание в день'],
        en:['Fleet spaces','Depot','Level','spaces','Upgrade','Maximum level','Repair discount','Upgrades reduce fleet wear and maintenance costs. Repairs use your best-equipped depot.','Build a depot to expand and repair your fleet.','Insufficient funds','Daily upkeep'],
        uk:['Місць у парку','Депо','Рівень','місць','Поліпшити','Максимальний рівень','Знижка на ремонт','Поліпшення зменшують знос і витрати на обслуговування. Ремонт виконує найкраще депо.','Побудуйте депо для розширення й ремонту парку.','Недостатньо коштів','Утримання за день'],
        cs:['Místa ve vozovém parku','Depo','Úroveň','míst','Vylepšit','Maximální úroveň','Sleva na opravy','Vylepšení snižují opotřebení a náklady na údržbu. Opravy probíhají v nejlepším depu.','Postavte depo pro rozšíření a opravy vozového parku.','Nedostatek peněz','Denní provoz'],
        pl:['Miejsca we flocie','Zajezdnia','Poziom','miejsc','Ulepsz','Maksymalny poziom','Zniżka na naprawy','Ulepszenia zmniejszają zużycie i koszty serwisu. Naprawy prowadzi najlepsza zajezdnia.','Zbuduj zajezdnię, aby rozbudować i naprawiać flotę.','Brak środków','Utrzymanie dziennie'],
        es:['Plazas de flota','Depósito','Nivel','plazas','Mejorar','Nivel máximo','Descuento en reparaciones','Las mejoras reducen el desgaste y el mantenimiento. Las reparaciones se realizan en tu mejor depósito.','Construye un depósito para ampliar y reparar la flota.','Fondos insuficientes','Mantenimiento diario'],
        de:['Stellplätze','Depot','Stufe','Plätze','Ausbauen','Höchste Stufe','Reparaturrabatt','Ausbauten senken Verschleiß und Wartungskosten. Reparaturen erfolgen im besten Depot.','Baue ein Depot, um die Flotte zu erweitern und zu reparieren.','Nicht genügend Geld','Unterhalt pro Tag'],
        zh:['车队容量','车库','等级','个车位','升级','最高等级','维修折扣','升级降低磨损和维护费。维修在等级最高的车库进行。','建造车库以扩大车队并维修车辆。','资金不足','每日维护费']
    };
    function panel(root) {
        const l=words[lang]||words.en;
        const owned=levels(s),total=stats(s),fleet=window.metroFleetData?.snapshot().length||0;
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
            title.textContent=l[1]+' '+(index+1)+' · '+l[2]+' '+level+'/'+tiers.length;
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
    s.depots=s.depotLevels.length;
    const capacity=state=>stats(state).capacity;
    window.metroDepots={capacity,stats,add,remove,upgrade,panel};
})();
