(() => {
    const labels={
        ru:['Елена Вайс · Мэр','Задания мэра','Город готов поддержать новую сеть. Начните с короткой линии и довезите первую тысячу пассажиров.','Отличная работа! Теперь у жителей есть новый способ ездить по городу. Выплачиваю обещанную награду.','Первые 25 поездок','Довезите 25 пассажиров до конечной точки их поездки.','Перевезите 1 000 пассажиров','Считаются завершённые поездки по всей сети. Поездка с пересадкой считается один раз.','100 поездок с пересадкой','Соедините линии общей остановкой и довезите 100 пассажиров с пересадкой.','Удобный подвоз к метро','Соедините автобус с метро на общей остановке. Три дня подряд держите среднее ожидание на подвозящем автобусе до 10 минут. Нужно не меньше 10 посадок за день.','Награда','Награда получена'],
        en:['Elena Weiss · Mayor','Mayor’s contracts','The city is ready to support your network. Start with a short route and get the first thousand passengers to their destinations.','Well done. Residents have a new way to get around. The city has paid your reward.','First 25 trips','Get 25 passengers to their final destinations.','Carry 1,000 passengers','Completed journeys count across your network. A journey with a transfer counts once.','100 journeys with transfers','Connect routes at a shared stop and complete 100 journeys with a transfer.','A good connection to the metro','Connect a bus and metro at a shared stop. Keep the average wait on the feeder bus to 10 minutes for three consecutive days, with at least 10 boardings each day.','Reward','Reward paid'],
        uk:['Елена Вайс · Мер','Завдання мера','Місто готове підтримати нову мережу. Почніть із короткого маршруту та довезіть першу тисячу пасажирів.','Чудова робота! Містяни отримали новий спосіб пересування. Винагороду виплачено.','Перші 25 поїздок','Довезіть 25 пасажирів до кінцевої точки поїздки.','Перевезіть 1 000 пасажирів','Рахуються завершені поїздки всією мережею. Поїздка з пересадкою рахується один раз.','100 поїздок із пересадкою','З’єднайте лінії спільною зупинкою та довезіть 100 пасажирів із пересадкою.','Зручне сполучення з метро','З’єднайте автобус і метро спільною зупинкою. Тримайте середнє очікування до 10 хвилин три дні поспіль. Потрібно не менше 10 посадок за день.','Винагорода','Винагороду виплачено']
    };
    const text=()=>labels[lang]||labels.en;
    const goals=[
        {key:'starter',target:25,reward:150000,measure:()=>s.completedTrips||0},
        {key:'thousand',target:1000,reward:1200000,measure:()=>s.completedTrips||0},
        {key:'transfers',target:100,reward:650000,measure:()=>s.completedTransfers||0},
        {key:'feeder',target:3,reward:900000,measure:()=>s.mayor?.feederDays||0}
    ];
    const state=s.mayor??={};
    const paid=state.paid??={};
    const root=$('mayorContracts');
    let lastPanel='';
    function world(){
        try{return JSON.parse(storage.getItem('metroWorld'))||{}}catch{return {}}
    }
    function textForEvent(event){
        if(event.contract==='offer')return text()[2];
        const index=goals.findIndex(goal=>goal.key===event.contract);
        return index<0?text()[3]:text()[3]+' '+text()[4+index*2]+' · '+money(goals[index].reward);
    }
    function panel(){
        const key=JSON.stringify([lang,s.currencyOverride,s.country,goals.map(goal=>[goal.measure(),Boolean(paid[goal.key])])]);
        if(lastPanel===key)return;
        lastPanel=key;
        const title=document.createElement('h3');
        title.textContent=text()[1];
        root.replaceChildren(title,...goals.map((goal,index)=>{
            const done=Boolean(paid[goal.key]),value=Math.min(goal.target,goal.measure());
            const card=document.createElement('article');
            const heading=document.createElement('strong');
            heading.textContent=text()[4+index*2];
            const detail=document.createElement('small');
            detail.textContent=text()[5+index*2];
            const progress=document.createElement('progress');
            progress.max=goal.target;progress.value=done?goal.target:value;
            progress.setAttribute('aria-label',heading.textContent);
            const reward=document.createElement('small');
            reward.textContent=(done?text()[13]:value.toLocaleString(lang)+' / '+goal.target.toLocaleString(lang)+' · '+text()[12])+' · '+money(goal.reward);
            card.append(heading,detail,progress,reward);
            return card;
        }));
    }
    function advance(){
        const last=s.routeHistory?.at(-1);
        if(last&&state.lastFeederDay!==last.day){
            const {routes=[]}=world();
            const metroStops=new Set(routes.flatMap((route,index)=>route?.type===3&&!route.deleted&&last.lines[index]?.boardings?route.ids:[]));
            const qualified=routes.some((route,index)=>{
                if(route?.type!==0||route.deleted||!route.ids.some(id=>metroStops.has(id)))return false;
                const stats=last.lines[index];
                return stats?.boardings>=10&&stats.wait/stats.boardings<=10;
            });
            state.feederDays=qualified?(state.lastFeederDay===last.day-1?state.feederDays||0:0)+1:0;
            state.lastFeederDay=last.day;
        }
        evaluate();
    }
    function evaluate(){
        if(!$('mainMenu').hidden)return;
        let changed=false;
        if(!state.offered&&world().routes?.some(route=>route&&!route.deleted)){
            state.offered=true;
            metroEvents.mayor('offer');
            changed=true;
        }
        for(const goal of goals){
            if(paid[goal.key]||goal.measure()<goal.target)continue;
            paid[goal.key]=true;
            s.cash+=goal.reward;
            metroEvents.mayor(goal.key);
            changed=true;
        }
        if(changed)render();
        if(changed||!$('taskPanel').hidden)panel();
    }
    window.metroMayor={name:()=>text()[0],textForEvent};
    metroEvents.refresh();
    document.addEventListener('routeBuilt',evaluate);
    $('day').addEventListener('click',advance);
    $('lang').addEventListener('change',panel);
    document.addEventListener('currencyChanged',panel);
    setInterval(evaluate,1000);
    panel();
})();
