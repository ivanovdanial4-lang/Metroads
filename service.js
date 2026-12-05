(() => {
    const choices = [0,1,2,3,4,5,6,8,10,12,15,20,30];
    const peak = minute => (minute >= 420 && minute < 600) || (minute >= 960 && minute < 1140);
    const interval = value => choices.includes(Number(value)) ? Number(value) : 0;
    const headway = (route, minute) => 60 * interval(route.service?.[peak(minute) ? 'peak' : 'regular']);
    const clock = () => Number(storage.getItem('metroClock') || 360);
    const words = {
        ru:['Интервал в часы пик','Интервал вне пика','Свободный выпуск','Остановка','Ожидают','Куда едут','Ближайший рейс','На остановке','Нет машин на линии','Общий участок','Пассажиры','Свободно мест','Время движения','Пассажирка','Отправление через'],
        en:['Peak headway','Off-peak headway','Unscheduled service','Stop','Waiting','Destinations','Next arrival','At the stop','No vehicles in service','Shared segment','Passengers','Free seats','Simulation travel time','Passenger','Departs in'],
        uk:['Інтервал у години пік','Інтервал поза піком','Вільний випуск','Зупинка','Чекають','Куди їдуть','Найближчий рейс','На зупинці','Немає машин на лінії','Спільна ділянка','Пасажири','Вільних місць','Час руху','Пасажирка','Відправлення через'],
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
    function controls(route, onChange) {
        const box = document.createElement('div');
        box.className = 'lineService';
        for (const [i,key] of ['peak','regular'].entries()) {
            const label = document.createElement('label');
            label.textContent = t(i);
            label.title = t(12);
            const select = document.createElement('select');
            for (const n of choices) select.add(new Option(n ? duration(n * 60) : t(2),n));
            select.value = interval(route.service?.[key]);
            select.onchange = () => onChange(key, Number(select.value));
            if(key==='peak'){
                const hours=document.createElement('small');
                hours.textContent='07:00–10:00 · 16:00–19:00';
                label.append(hours);
            }
            label.append(select);
            box.append(label);
        }
        return box;
    }
    window.metroService = {interval,headway,clock,t,duration,controls};
})();
