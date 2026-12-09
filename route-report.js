(() => {
    const labels={
        ru:['Отчёт по маршруту','Сегодня','Последний закрытый день','Выручка за билеты','Расходы линии','Результат линии','Посадки','Из них с пересадкой','Средняя загрузка','Среднее ожидание до посадки','Пропустили машину из-за переполнения','Билет учитывается на линии первой посадки. Общие расходы сети отражены в экономике.','Машины переполнены. Добавьте рейс или назначьте более вместительную машину.','Пассажиры ждут долго, хотя места есть. Попробуйте сократить интервал.','Собираю данные о рейсах.','Подключите машину к маршруту.','Спрос обслуживается текущим выпуском.'],
        en:['Route report','Today','Last completed day','Ticket revenue','Route expenses','Route result','Boardings','Transfer boardings','Average occupancy','Average wait before boarding','Left behind by full vehicles','Tickets count towards the first leg. Shared costs are shown in Finances.','Vehicles are full. Add a departure or assign a higher-capacity vehicle.','Passengers wait a long time despite spare seats. Try a shorter headway.','Collecting trip data.','Assign a vehicle to this route.','Current departures are meeting demand.'],
        uk:['Звіт за маршрутом','Сьогодні','Останній завершений день','Виручка за квитки','Витрати лінії','Результат лінії','Посадки','З них із пересадкою','Середня заповненість','Середнє очікування до посадки','Не сіли через переповнення','Квиток зараховується першій лінії. Загальні витрати мережі показано в економіці.','Транспорт переповнений. Додайте рейс або місткішу машину.','Пасажири довго чекають, хоча місця є. Спробуйте скоротити інтервал.','Збираю дані про рейси.','Призначте машину на маршрут.','Поточна кількість рейсів відповідає попиту.']
    };
    const labelsFor=()=>labels[lang]||labels.en;
    function advice(index){
        const stats=s.operations?.lines?.[index];
        if(!stats?.capacity){
            const fleet=window.metroFleetData?.snapshot()||[];
            return labelsFor()[fleet.some(v=>v.route===index&&!v.serviceJob?.finish&&metroFleetRules.condition(v)>=20)?14:15];
        }
        const load=stats.load/stats.capacity;
        if(stats.missed>0)return labelsFor()[12];
        if(stats.boardings&&stats.wait/stats.boardings>10&&load<.85)return labelsFor()[13];
        return labelsFor()[16];
    }
    function panel(world,index,open=false){
        const words=labelsFor();
        const root=document.createElement('details');
        root.className='routeReport';
        root.open=open;
        const headline=document.createElement('summary');
        headline.textContent=words[0];
        const period=document.createElement('select');
        period.setAttribute('aria-label',words[0]);
        period.append(new Option(words[1],'today'),new Option(words[2],'past'));
        const list=document.createElement('dl');
        const description=document.createElement('small');
        description.textContent=words[11];
        const render=()=>{
            if(!root.open)return;
            const d=metroFinance.lineReport(index,world,period.value==='today');
            const number=n=>new Intl.NumberFormat(lang,{maximumFractionDigits:0}).format(n||0);
            const values=[money(d.tickets||0),money(d.cost||0),money((d.tickets||0)-(d.cost||0)),
                number(d.boardings),number(d.transfers),d.capacity?number(100*d.load/d.capacity)+'%':'—',
                d.boardings?new Intl.NumberFormat(lang,{style:'unit',unit:'minute',maximumFractionDigits:1}).format(d.wait/d.boardings):'—',number(d.missed)];
            const content=JSON.stringify(values);
            if(list.dataset.values===content)return;
            list.dataset.values=content;
            list.replaceChildren(...values.flatMap((value,i)=>{
                const term=document.createElement('dt'),data=document.createElement('dd');
                term.textContent=words[i+3];data.textContent=value;
                return [term,data];
            }));
        };
        period.onchange=root.ontoggle=render;
        root.updateReport=render;
        root.append(headline,period,list,description);
        return root;
    }
    window.metroRouteReport={panel,advice};
})();
