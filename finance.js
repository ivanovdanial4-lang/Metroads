(() => {
    const labels={en:['Financial report','Tickets','Advertising','Subsidies','Wages','Fuel','Electricity','Maintenance','Infrastructure','Interest','Profit','Repay loan','Advertising contract','Last 30 days','Daily profit','Today','tickets sold','distance covered','Last completed day'],ru:['Финансовый отчёт','Билеты','Реклама','Субсидии','Зарплаты','Топливо','Электричество','Обслуживание','Инфраструктура','Проценты','Прибыль','Погасить кредит','Рекламный контракт','Последние 30 дней','Прибыль за день','Сегодня','продано билетов','пробег','Последний закрытый день'],uk:['Фінансовий звіт','Квитки','Реклама','Субсидії','Зарплати','Паливо','Електрика','Обслуговування','Інфраструктура','Відсотки','Прибуток','Погасити кредит','Рекламний контракт','Останні 30 днів','Прибуток за день','Сьогодні','продано квитків','пробіг','Останній завершений день'],cs:['Finanční přehled','Jízdenky','Reklama','Dotace','Mzdy','Palivo','Elektřina','Údržba','Infrastruktura','Úroky','Zisk','Splatit úvěr','Reklamní smlouva','Posledních 30 dní','Denní zisk','Dnes','prodáno jízdenek','ujetá vzdálenost','Poslední dokončený den'],pl:['Raport finansowy','Bilety','Reklama','Dotacje','Płace','Paliwo','Energia','Utrzymanie','Infrastruktura','Odsetki','Zysk','Spłać kredyt','Umowa reklamowa','Ostatnie 30 dni','Zysk dzienny','Dziś','sprzedane bilety','przebieg','Ostatni zakończony dzień'],es:['Informe financiero','Billetes','Publicidad','Subsidios','Salarios','Combustible','Electricidad','Mantenimiento','Infraestructura','Intereses','Beneficio','Pagar préstamo','Contrato publicitario','Últimos 30 días','Beneficio diario','Hoy','billetes vendidos','distancia recorrida','Último día cerrado'],de:['Finanzbericht','Fahrkarten','Werbung','Zuschüsse','Löhne','Kraftstoff','Strom','Wartung','Infrastruktur','Zinsen','Gewinn','Kredit tilgen','Werbevertrag','Letzte 30 Tage','Tagesgewinn','Heute','verkaufte Fahrkarten','Fahrleistung','Letzter abgeschlossener Tag'],zh:['财务报告','车票','广告','补贴','工资','燃料','电力','维护','基础设施','利息','利润','偿还贷款','广告合同','最近30天','每日利润','今天','已售车票','行驶距离','最近结算日']};

    const read=(key,fallback)=>{
        try{return JSON.parse(storage.getItem(key)||'null')||fallback}catch{return fallback}
    };
    const empty=day=>({day,tickets:0,passengers:0,loads:{},vehicles:{}});
    const hourlyWages=[90,110,100,150];
    const hourlyLabels={ru:'экипаж/ч',en:'crew/hr',uk:'екіпаж/год',cs:'posádka/h',pl:'załoga/godz.',es:'personal/h',de:'Personal/Std.',zh:'人员/小时'};
    const crewRateLabel=model=>(hourlyLabels[lang]||hourlyLabels.en)+' '+money(hourlyWages[model.kind]);
    let dirty=false, liveSummary;
    function activity(day=s.day){
        return s.operations?.day===day?s.operations:empty(day);
    }
    function record(){
        s.operations=activity();
        dirty=true;
        return s.operations;
    }
    function stopVisit(route,visit){
        if(!Number.isInteger(route)||route<0)return;
        const today=record(),revenue=visit.tickets*ticketPrice(s);
        today.tickets+=revenue;
        today.passengers+=visit.tickets;
        today.loads[route]=(today.loads[route]||0)+visit.count;
        const stats=((today.lines??={})[route]??={tickets:0,boardings:0,transfers:0,wait:0,missed:0,load:0,capacity:0});
        stats.tickets+=revenue;
        stats.boardings+=visit.count;
        stats.transfers+=visit.transfers;
        stats.wait+=visit.wait;
        stats.missed+=visit.missed;
        stats.load+=visit.load;
        stats.capacity+=visit.capacity;
    }
    function operatingMinutes(run,model){
        // Earlier saves recorded distance with one second of motion per game minute.
        return run?.minutes??Math.min(1440,(run?.meters||0)*3.6/model.speed);
    }
    const payroll=(model,minutes)=>Math.round(hourlyWages[model.kind]*minutes/60);
    const routeDistances=(run,route)=>run?.routes??(route>=0&&run?.meters?{[route]:run.meters}:{});
    function minutesByRoute(run,route,minutes){
        if(run?.routeMinutes)return run.routeMinutes;
        if(!run?.meters)return {};
        return Object.fromEntries(Object.entries(routeDistances(run,route)).map(([id,meters])=>[id,minutes*meters/run.meters]));
    }
    function drive(vehicle,meters,minutes){
        const today=record();
        const run=today.vehicles[vehicle.number]??={model:vehicle.model,condition:vehicle.condition,meters:0,minutes:0};
        run.minutes=operatingMinutes(run,window.metroCatalog[vehicle.model]);
        run.routeMinutes=minutesByRoute(run,vehicle.route,run.minutes);
        run.routes=routeDistances(run,vehicle.route);
        run.condition=vehicle.condition;
        run.odometer=vehicle.odometer;
        run.lastServiceAt=vehicle.lastServiceAt;
        run.meters+=meters;
        run.minutes+=minutes;
        run.routes[vehicle.route]=(run.routes[vehicle.route]||0)+meters;
        run.routeMinutes[vehicle.route]=(run.routeMinutes[vehicle.route]||0)+minutes;
    }

    function calculate(state,w,fleet,catalog,day=state.operations||empty(state.day)){
        const depot=metroDepots.stats(state);
        const maintenance=metroStops.kinds.map(kind=>metroDepots.stats(state,kind).maintenance);
        const b={tickets:Math.round(day.tickets),ads:0,subsidy:state.contract&&day.passengers>=300?15000:0,
            wages:0,fuel:0,electricity:0,maintenance:0,infrastructure:depot.upkeep+(w.stops||[]).filter(Boolean).length*100,
            interest:Math.round((state.debt||0)*.06/365),lineCosts:{}};
        const runs=day.vehicles||{};
        const vehicles=new Map(Object.entries(runs));
        // A sale removes the vehicle from the fleet, while its completed work belongs to this day.
        for(const v of fleet)if(v&&catalog[v.model])vehicles.set(String(v.number),v);
        for(const [number,v] of vehicles){
            const m=catalog[v.model];
            if(!m)continue;
            const run=runs[number];
            const distance=run?.meters||0;
            const active=distance>0;
            const base=m.expense;
            const minutes=operatingMinutes(run,m);
            const wages=payroll(m,minutes);
            const energy=Math.round(base*.30*distance/80000);
            b.wages+=wages;
            if(m.kind===0&&!/electric/i.test(m.name))b.fuel+=energy;
            else b.electricity+=energy;
            if(state.ads&&active)b.ads+=Math.round(m.cap*8*Math.min(1,distance/12000));
            const condition=metroFleetRules.condition(v);
            const upkeep=condition<100||metroFleetRules.due(v)?
                Math.round(base*(active?.25:.12)*maintenance[m.kind]*(1+(100-condition)/100)):0;
            b.maintenance+=upkeep;
            if(minutes>0){
                for(const [route,worked] of Object.entries(minutesByRoute(run,v.route,minutes))){
                    b.lineCosts[route]=(b.lineCosts[route]||0)+wages*worked/minutes;
                }
            }
            if(active){
                for(const [route,meters] of Object.entries(routeDistances(run,v.route))){
                    b.lineCosts[route]=(b.lineCosts[route]||0)+(energy+upkeep)*meters/distance;
                }
            }
        }
        for(const [index,r] of (w.routes||[]).entries()){
            if(!r||r.deleted)continue;
            const p=r.path||(r.ids||[]).map(i=>w.stops?.[i]).filter(Boolean);
            const km=metroRail.length(p)/1000;
            const cost=Math.round(km*[40,180,120,350][r.type]);
            b.infrastructure+=cost;
            b.lineCosts[index]=(b.lineCosts[index]||0)+cost;
        }
        return b;
    }

    function settle(day){
        const finished=activity(day);
        const w=read('metroWorld',{});
        const fleet=window.metroFleetData?.snapshot()??read('metroFleet',[]);
        const b=calculate(s,w,Array.isArray(fleet)?fleet:[],window.metroCatalog,finished);
        s.passengers=finished.passengers;
        s.transfers=Math.max(0,(s.completedTransfers||0)-(s.lastSettledTransfers||0));
        s.lastSettledTransfers=s.completedTransfers||0;
        s.lineLoads=(w.routes||[]).map((_,i)=>finished.loads[i]||0);
        s.income=b.tickets+b.ads+b.subsidy;
        s.expenses=b.wages+b.fuel+b.electricity+b.maintenance+b.infrastructure+b.interest;
        s.cash+=s.income-s.expenses;
        s.financialBreakdown=b;
        const lines=Object.fromEntries((w.routes||[]).flatMap((route,index)=>route&&!route.deleted?
            [[index,{...finished.lines?.[index],cost:Math.round(b.lineCosts[index]||0)}]]:[]));
        s.routeHistory=[...(s.routeHistory||[]),{day,lines}].slice(-7);
        const history=Array.isArray(s.financeHistory)?s.financeHistory:[];
        s.financeHistory=[...history,{day,income:s.income,expenses:s.expenses}].slice(-30);
        s.operations=empty(s.day);
        dirty=false;
    }

    function saveActivity(){
        if(!dirty||storage.getItem('metroStart')==='1')return;
        storage.setItem('metroEconomy',JSON.stringify(s));
        dirty=false;
    }
    window.addEventListener('pagehide',saveActivity);
    setInterval(saveActivity,5000);

    function showLive(){
        if(!liveSummary||$('finance').hidden)return;
        const l=labels[lang]||labels.en;
        const today=activity();
        const runs=Object.values(today.vehicles);
        const km=runs.reduce((sum,v)=>sum+v.meters,0)/1000;
        const wages=runs.reduce((sum,run)=>{
            const model=window.metroCatalog[run.model];
            return model?sum+payroll(model,operatingMinutes(run,model)):sum;
        },0);
        const distance=new Intl.NumberFormat(lang,{style:'unit',unit:'kilometer',maximumFractionDigits:1}).format(km);
        const text=l[15]+' · '+l[16]+' '+today.passengers.toLocaleString(lang)+' · '+money(today.tickets)+' · '+l[17]+' '+distance+
            ' · '+l[4]+' '+money(wages);
        if(liveSummary.textContent!==text)liveSummary.textContent=text;
    }
    setInterval(showLive,1000);

    function show(){
        const l=labels[lang]||labels.en;
        const root=$('financeReport');
        root.replaceChildren();
        const title=document.createElement('h3');
        title.textContent=l[0];
        liveSummary=document.createElement('p');
        root.append(title,liveSummary);
        showLive();
        const reportPeriod=document.createElement('small');
        reportPeriod.textContent=l[18];
        root.append(reportPeriod);
        const keys=['tickets','ads','subsidy','wages','fuel','electricity','maintenance','infrastructure','interest'];
        for(const [i,key] of keys.entries()){
            const row=document.createElement('div');
            row.className='financeRow';
            const name=document.createElement('span'),value=document.createElement('strong');
            name.textContent=l[i+1];
            value.textContent=(i<3?'+':'−')+money(s.financialBreakdown?.[key]||0);
            row.append(name,value);
            root.append(row);
        }
        const profit=document.createElement('p');
        profit.textContent=l[10]+' · '+money(s.income-s.expenses);
        root.append(profit);
        $('repayLoan').textContent=l[11]+' · '+money(Math.min(1000000,s.debt||0));
        $('repayLoan').disabled=!s.debt||s.cash<Math.min(1000000,s.debt);
        $('adsToggle').textContent=(s.ads?'✓ ':'')+l[12];
        const history=s.financeHistory||[],max=Math.max(1,...history.map(x=>Math.abs(x.income-x.expenses)));
        const chart=document.createElement('div');
        chart.className='financeHistory';
        chart.setAttribute('aria-label',l[13]);
        for(const entry of history){
            const bar=document.createElement('div'),net=entry.income-entry.expenses;
            bar.style.height=Math.max(3,Math.abs(net)/max*65)+'px';
            bar.style.background=net>=0?'#37b980':'#e65d64';
            bar.title=l[14]+' '+entry.day+' · '+money(net);
            chart.append(bar);
        }
        root.append(document.createTextNode(l[13]),chart);
    }

    $('repayLoan').onclick=()=>{
        const n=Math.min(1000000,s.debt||0);
        if(n>0&&s.cash>=n){s.cash-=n;s.debt-=n;render();show()}
    };
    $('adsToggle').onclick=()=>{s.ads=!s.ads;render();show()};
    for(const id of ['day','open','lang','loan'])$(id).addEventListener(id==='lang'?'change':'click',show);
    function lineReport(index,w,today=true){
        if(!today)return s.routeHistory?.at(-1)?.lines?.[index]||{};
        const current=activity();
        const costs=calculate(s,w,window.metroFleetData.snapshot(),window.metroCatalog,current).lineCosts;
        return {...current.lines?.[index],cost:Math.round(costs[index]||0)};
    }
    window.metroFinance={settle,calculate,stopVisit,drive,lineReport,crewRateLabel};
    show();
})();
