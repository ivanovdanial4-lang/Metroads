(() => {
    const labels={
        ru:['В резерве','Ремонт ближайшей ночью','Ждёт заезда в депо','В ремонте до','Подменяет машину','Ночное обслуживание оплачивается при записи. Если есть резервная машина того же типа, она выйдет на линию.'],
        en:['Reserve','Service tonight','Waiting for depot','In service until','Covering vehicle','Night service is paid when booked. An available reserve vehicle of the same type takes over the route.'],
        uk:['У резерві','Ремонт найближчої ночі','Чекає заїзду в депо','У ремонті до','Підміняє машину','Нічне обслуговування оплачується під час запису. Резервна машина того самого типу вийде на маршрут.']
    };
    const labelsFor=()=>labels[lang]||labels.en;
    const now=()=>((s.day||1)-1)*1440+metroService.clock();
    function nightStart(time){
        const minute=time%1440;
        return minute<360||minute>=1320?time:time-minute+1320;
    }
    function dueAt(job){
        const minute=job.finish%1440;
        const time=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
        return time+' · '+(lang==='ru'?'день ':lang==='uk'?'день ':'day ')+(Math.floor(job.finish/1440)+1);
    }
    function book(v,night){
        const time=now();
        v.serviceJob={start:night?nightStart(time):time};
    }
    function begin(v,fleet,time){
        v.serviceJob.finish=time+[180,300,240,480][metroCatalog[v.model].kind];
        if(v.route<0)return;
        const reserve=fleet.find(candidate=>candidate.reserve&&candidate.route<0&&!candidate.coverFor&&!candidate.serviceJob&&
            !metroFleetRules.due(candidate)&&metroFleetRules.condition(candidate)>=45&&metroCatalog[candidate.model]?.kind===metroCatalog[v.model].kind);
        if(reserve){reserve.coverFor=v.number;reserve.route=v.route}
    }
    function finish(v,fleet){
        metroFleetRules.repair(v);
        delete v.serviceJob;
        for(const candidate of fleet)if(candidate.coverFor===v.number)candidate.returnToReserve=true;
    }
    const unavailable=v=>Boolean(v.serviceJob?.finish);
    window.metroWorkshop={labelsFor,now,dueAt,book,begin,finish,unavailable};
})();
