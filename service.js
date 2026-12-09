(() => {
    const maxInterval=1440;
    const peak = minute => (minute >= 420 && minute < 600) || (minute >= 960 && minute < 1140);
    const interval = value => {
        const n=Number(value);
        return Number.isInteger(n) && n>=0 && n<=maxInterval ? n : 0;
    };
    function automatic(cycles, minute, queue) {
        const capacity=cycles.reduce((rate,seconds)=>seconds>0 ? rate+1/seconds : rate,0);
        if(!capacity)return 0;
        // The game clock advances one minute per second of simulated motion.
        const minimum=queue>=30?3:peak(minute)?5:8;
        return Math.max(minimum,Math.ceil(1/capacity))*60;
    }
    const headway = (route, minute, seconds=0) => {
        if(route.service?.auto===true)return seconds;
        const service=route.service;
        const setting=peak(minute)?service?.peak??service?.regular:service?.regular;
        return interval(setting)*60;
    };
    const clock = () => Number(storage.getItem('metroClock') || 360);
    const words = {
        ru:['Интервал в часы пик','Обычный интервал','Свободный выпуск','Остановка','Ожидают','Куда едут','Ближайший рейс','На остановке','Нет машин на линии','Общий участок','Пассажиры','Свободно мест','Время движения','Пассажирка','Отправление через'],
        en:['Peak headway','Default headway','Unscheduled service','Stop','Waiting','Destinations','Next arrival','At the stop','No vehicles in service','Shared segment','Passengers','Free seats','Simulation travel time','Passenger','Departs in'],
        uk:['Інтервал у години пік','Звичайний інтервал','Вільний випуск','Зупинка','Чекають','Куди їдуть','Найближчий рейс','На зупинці','Немає машин на лінії','Спільна ділянка','Пасажири','Вільних місць','Час руху','Пасажирка','Відправлення через'],
        cs:['Interval ve špičce','Interval mimo špičku','Bez rozvrhu','Zastávka','Čekají','Cíle cest','Nejbližší příjezd','Na zastávce','Bez vozidel na lince','Společný úsek','Cestující','Volná místa','Jízdní čas simulace','Cestující','Odjezd za'],
        pl:['Odstęp w szczycie','Odstęp poza szczytem','Bez rozkładu','Przystanek','Oczekują','Cele podróży','Najbliższy przyjazd','Na przystanku','Brak pojazdów na linii','Wspólny odcinek','Pasażerowie','Wolne miejsca','Czas jazdy w symulacji','Pasażerka','Odjazd za'],
        es:['Intervalo en hora punta','Intervalo fuera de hora punta','Sin horario','Parada','En espera','Destinos','Próxima llegada','En la parada','Sin vehículos en servicio','Tramo compartido','Pasajeros','Plazas libres','Tiempo de viaje simulado','Pasajera','Salida en'],
        de:['Takt zur Hauptverkehrszeit','Takt außerhalb der Hauptverkehrszeit','Ohne Fahrplan','Haltestelle','Wartende','Fahrtziele','Nächste Ankunft','An der Haltestelle','Keine Fahrzeuge auf der Linie','Gemeinsamer Abschnitt','Fahrgäste','Freie Plätze','Simulierte Fahrzeit','Fahrgast','Abfahrt in'],
        zh:['高峰发车间隔','非高峰发车间隔','自由发车','车站','等候','目的地','下一班车','已到站','线路暂无车辆','共线路段','乘客','空余座位','模拟行驶时间','女乘客','发车倒计时']
    };
    const t = i => (words[lang] || words.en)[i];
    function duration(seconds) {
        const unit = seconds >= 60 ? 'minute' : 'second';
        const value = Math.ceil(unit === 'minute' ? seconds / 60 : seconds);
        return new Intl.NumberFormat(lang,{style:'unit',unit,unitDisplay:'short'}).format(value);
    }
    const dispatcherLabels={
        ru:['Автодиспетчер','Интервал от последнего отправления с каждой конечной. 0 — свободный выпуск. Пустое поле пика берёт обычный интервал.','Назначьте исправную машину','Текущий интервал'],
        en:['Automatic dispatcher','Headway from the last departure at each terminal. 0 allows free departures. A blank peak field uses the default.','Assign a working vehicle','Current headway'],
        uk:['Автодиспетчер','Інтервал від останнього відправлення з кожної кінцевої. 0 — вільний випуск.','Призначте справну машину','Поточний інтервал'],
        cs:['Automatický dispečer','Interval od posledního odjezdu z každé konečné. 0 znamená volné odjezdy.','Přiřaďte provozuschopné vozidlo','Aktuální interval'],
        pl:['Automatyczny dyspozytor','Odstęp od ostatniego odjazdu z każdej pętli. 0 oznacza swobodne odjazdy.','Przydziel sprawny pojazd','Aktualny odstęp'],
        es:['Despachador automático','Intervalo desde la última salida de cada terminal. Con 0, las salidas son libres.','Asigna un vehículo operativo','Intervalo actual'],
        de:['Automatische Disposition','Takt seit der letzten Abfahrt an jeder Endstelle. 0 erlaubt freie Abfahrten.','Betriebsfähiges Fahrzeug zuweisen','Aktueller Takt'],
        zh:['自动调度员','从各终点站上次发车开始计时。0 表示自由发车。','请分配可运行车辆','当前发车间隔']
    };

    function controls(route, index, onChange) {
        const words=dispatcherLabels[lang]||dispatcherLabels.en;
        const box=document.createElement('div');
        box.className='lineService';
        const label=document.createElement('label');
        label.className='dispatcherToggle';
        const toggle=document.createElement('input');
        toggle.type='checkbox';
        toggle.checked=route.service?.auto===true;
        label.append(toggle,document.createTextNode(words[0]));
        const notice=document.createElement('small');
        notice.className='dispatcherNotice';
        const manual=document.createElement('div');
        manual.className='dispatcherManual';
        let peakInput;
        const minuteUnit=new Intl.NumberFormat(lang,{style:'unit',unit:'minute',unitDisplay:'short'})
            .formatToParts(1).find(part=>part.type==='unit')?.value||'min';
        for(const [i,key] of ['peak','regular'].entries()){
            const field=document.createElement('label');
            field.textContent=t(i)+' ('+minuteUnit+')';
            field.title=t(12);
            const input=document.createElement('input');
            input.type='number';
            input.min=0;
            input.max=maxInterval;
            input.step=1;
            input.inputMode='numeric';
            const value=()=>key==='peak'&&route.service?.peak==null?'':interval(route.service?.[key]);
            input.value=value();
            if(key==='peak')peakInput=input;
            input.onchange=()=>{
                if(!input.checkValidity()||(key==='regular'&&input.value==='')){
                    input.value=value();
                    return;
                }
                const next=input.value===''?null:Number(input.value);
                (route.service||={})[key]=next;
                onChange(key,next);
                update();
            };
            if(key==='peak'){
                const help=document.createElement('small');
                help.textContent='07:00–10:00 · 16:00–19:00';
                field.append(help);
            }
            field.append(input);
            manual.append(field);
        }
        toggle.onchange=()=>{
            (route.service||={}).auto=toggle.checked;
            onChange('auto',toggle.checked);
            manual.hidden=toggle.checked;
            if(toggle.checked)notice.textContent='';
            requestAnimationFrame(update);
        };
        function update(){
            manual.hidden=toggle.checked;
            peakInput.placeholder=String(interval(route.service?.regular));
            const planned=window.metroFleetLive?.headway(index,true)||0;
            const message=toggle.checked ? planned ? words[3]+' · '+duration(planned) : words[2] : words[1];
            const recommendation=toggle.checked?window.metroRouteReport?.advice(index):'';
            const status=[message,recommendation].filter(Boolean).join(' · ');
            if(notice.textContent!==status)notice.textContent=status;
        }
        box.updateDispatch=update;
        box.append(label,manual,notice);
        update();
        return box;
    }
    window.metroService = {interval,headway,automatic,clock,t,duration,controls};
})();
