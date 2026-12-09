(() => {
    const labels={
        ru:['Первые рейсы','Открыть','Пропустить шаг','Готово','Закрыть обучение',[
            ['Выберите город','Найдите город в верхней панели. Наведите центр карты на нужный район и нажмите «Выбрать стартовый район» в разделе «Строить».'],
            ['Постройте две остановки','Откройте строительство остановок, выберите «Автобус» и поставьте две остановки в своём районе.'],
            ['Соедините остановки','Создайте автобусный маршрут. Нажмите на первую остановку, затем на вторую и завершите маршрут.'],
            ['Постройте депо','В разделе «Депо» выберите транспорт для своего маршрута, нажмите «Построить» и выберите место на карте.'],
            ['Купите машину','В магазине выберите машину нужного типа. Для подержанной машины уже может быть доступен ремонт.'],
            ['Назначьте машину','В «Автопарке» откройте управление машиной и выберите её маршрут. Запустите время, если игра на паузе.'],
            ['Настройте выпуск и проверьте отчёт','Откройте настройки маршрута. Включите автодиспетчера или задайте интервал. В отчёте по маршруту появятся посадки, ожидание и выручка.'],
            ['Откройте задания мэра','Мэр выдаёт награды за выполненные поездки и удобные пересадки. Слоты сохранений находятся в главном меню.']]],
        en:['First departures','Open','Skip step','Done','Close tutorial',[
            ['Choose a city','Find a city in the top bar. Center the map on your starting area and select Claim starting district in Build.'],
            ['Build two stops','Open stop construction, pick Bus, and place two stops within your district.'],
            ['Connect the stops','Create a bus route. Select the first and second stops and finish the route.'],
            ['Build a depot','Choose the mode in Depots, select Build, and place it on your map.'],
            ['Buy a vehicle','Pick the matching vehicle type in the shop. Used vehicles can already be due for service.'],
            ['Assign the vehicle','Open the vehicle in Fleet and assign its route. Resume time if the game is paused.'],
            ['Set departures and try the report','Open route settings. Turn on the dispatcher or set a headway. Open the route report to see boardings, waiting and revenue.'],
            ['Open the mayor’s contracts','The city rewards completed journeys and transfers. Save slots are in the main menu.']]],
        uk:['Перші рейси','Відкрити','Пропустити крок','Готово','Закрити навчання',[
            ['Виберіть місто','Знайдіть місто, наведіть центр карти на потрібний район і натисніть «Обрати початковий район» у розділі будівництва.'],
            ['Побудуйте дві зупинки','Виберіть автобус і поставте дві зупинки у своєму районі.'],
            ['З’єднайте зупинки','Натисніть першу та другу зупинки й завершіть автобусний маршрут.'],
            ['Побудуйте депо','Виберіть потрібний тип у розділі «Депо» і місце на карті.'],
            ['Купіть транспорт','У магазині виберіть машину відповідного типу.'],
            ['Призначте машину','У парку призначте маршрут для машини та запустіть час.'],
            ['Налаштуйте рейси та відкрийте звіт','Увімкніть диспетчера або встановіть інтервал. Звіт показує посадки, очікування й виручку.'],
            ['Відкрийте завдання мера','Винагороду отримуєте за поїздки та пересадки. Слоти збереження є в головному меню.']]]
    };
    const l=()=>labels[lang]||labels.en;
    const tutorial=$('tutorial');
    const action=$('tutorialAction'),next=$('tutorialNext');
    let step=0;
    function world(){
        try{return JSON.parse(storage.getItem('metroWorld'))||{}}catch{return {}}
    }
    function routeOf(w){return w.routes?.find(route=>route&&!route.deleted)}
    function checkpoints(){
        const w=world(),route=routeOf(w),fleet=window.metroFleetData.snapshot();
        return [Boolean(w.origin),w.stops?.filter(Boolean).length>=2,Boolean(route),
            route?metroDepots.has(s,route.type):Boolean(s.depots),fleet.some(v=>!route||metroCatalog[v.model]?.kind===route.type),
            fleet.some(v=>v.route>=0&&w.routes?.[v.route]&&!w.routes[v.route].deleted),false,false];
    }
    function openNav(name){
        const button=document.querySelector('#sideNav [data-tab="'+name+'"]');
        const container=button?.closest('details');
        if(container)container.open=true;
        if(button?.getAttribute('aria-pressed')!=='true')button?.click();
    }
    const shortcuts=[
        ()=>{
            if(storage.getItem('metroCityName')){
                if($('buildbar').hidden)openNav('build');
                $('select').focus();
            }else requestAnimationFrame(()=>{
                $('hudCity').open=true;
                $('query').focus();
            });
        },
        ()=>{if($('buildbar').hidden)openNav('build');$('buildStop').click()},
        ()=>{if($('buildbar').hidden)openNav('build');$('buildRoute').click()},
        ()=>openNav('depot'),
        ()=>{openNav('fleet');$('shopOpen').click()},
        ()=>{openNav('fleet');const fleet=metroFleetData.snapshot();const model=routeOf(world())?.type;const first=fleet.find(v=>model==null||metroCatalog[v.model]?.kind===model);if(first)metroFleetUI.focusVehicle(first.number)},
        ()=>{openNav('lines');const line=$('lineList').querySelector('.lineManage');if(line)line.open=true},
        ()=>openNav('tasks')
    ];
    function close(){
        tutorial.hidden=true;
        storage.setItem('metroTutorialV3','1');
    }
    function show(){
        const words=l();
        const [title,detail]=words[5][step];
        $('tutorialTitle').textContent=title+' · '+(step+1)+' / '+shortcuts.length;
        $('tutorialText').textContent=detail;
        $('tutorialOpen').title=words[0];
        $('tutorialClose').setAttribute('aria-label',words[4]);
        action.textContent=words[1];
        next.textContent=words[step===shortcuts.length-1?3:2];
        tutorial.dataset.mood=step===shortcuts.length-1?'happy':'neutral';
    }
    function advance(){
        if(tutorial.hidden)return;
        const checkpointsNow=checkpoints();
        while(checkpointsNow[step])step++;
        show();
    }
    function open(){
        step=0;
        tutorial.hidden=false;
        advance();
    }
    action.onclick=()=>shortcuts[step]();
    next.onclick=()=>{if(step===shortcuts.length-1)close();else{step++;advance()}};
    $('tutorialClose').onclick=close;
    $('tutorialOpen').onclick=open;
    $('lang').addEventListener('change',show);
    const autostart=()=>{if(!storage.getItem('metroTutorialV3')&&!storage.getItem('metroTutorialV2'))open()};
    $('loadGame').addEventListener('click',autostart);
    if($('mainMenu').hidden)autostart();
    for(const ev of ['startingDistrictClaimed','routesChanged','stopsChanged','depotBuilt','fleetPurchased'])document.addEventListener(ev,advance);
    setInterval(advance,1000);
    show();
})();
