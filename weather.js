(() => {
    const dayMs=86400000;
    const weather={
        clear:{speed:[1,1,1,1],wear:1,icon:'☀'},
        clouds:{speed:[1,1,1,1],wear:1,icon:'☁'},
        rain:{speed:[.88,.94,.88,1],wear:1.10,icon:'☂'},
        downpour:{speed:[.72,.84,.72,.98],wear:1.25,icon:'☂',warning:true},
        snow:{speed:[.79,.89,.79,1],wear:1.18,icon:'❄'},
        snowfall:{speed:[.59,.73,.60,.99],wear:1.4,icon:'❄',warning:true},
        fog:{speed:[.78,.87,.78,1],wear:1,icon:'≋'},
        heat:{speed:[.94,.94,.94,.96],wear:1.15,icon:'☀'}
    };
    const texts={
        ru:['Зима','Весна','Лето','Осень','Ясно','Облачно','Дождь','Сильный дождь','Снег','Сильный снегопад','Туман','Жара','Скорость транспорта','Погода и дата','Снег замедлил наземный транспорт.','Из-за ливня наземный транспорт идёт медленнее.'],
        en:['Winter','Spring','Summer','Autumn','Clear','Cloudy','Rain','Heavy rain','Snow','Heavy snowfall','Fog','Heat','Vehicle speed','Weather and date','Snowfall has slowed surface transport.','Heavy rain has slowed surface transport.'],
        uk:['Зима','Весна','Літо','Осінь','Ясно','Хмарно','Дощ','Сильний дощ','Сніг','Сильний снігопад','Туман','Спека','Швидкість транспорту','Погода й дата','Сніг уповільнив наземний транспорт.','Через зливу наземний транспорт рухається повільніше.'],
        cs:['Zima','Jaro','Léto','Podzim','Jasno','Oblačno','Déšť','Silný déšť','Sníh','Husté sněžení','Mlha','Horko','Rychlost vozidel','Počasí a datum','Sněžení zpomalilo povrchovou dopravu.','Silný déšť zpomalil povrchovou dopravu.'],
        pl:['Zima','Wiosna','Lato','Jesień','Bezchmurnie','Pochmurno','Deszcz','Ulewa','Śnieg','Intensywne opady śniegu','Mgła','Upał','Prędkość pojazdów','Pogoda i data','Śnieg spowolnił transport naziemny.','Ulewa spowolniła transport naziemny.'],
        es:['Invierno','Primavera','Verano','Otoño','Despejado','Nublado','Lluvia','Lluvia intensa','Nieve','Nevada intensa','Niebla','Calor','Velocidad de vehículos','Tiempo y fecha','La nieve ha ralentizado el transporte de superficie.','La lluvia intensa ha ralentizado el transporte de superficie.'],
        de:['Winter','Frühling','Sommer','Herbst','Klar','Bewölkt','Regen','Starkregen','Schnee','Starker Schneefall','Nebel','Hitze','Fahrzeugtempo','Wetter und Datum','Schnee bremst den oberirdischen Verkehr.','Starkregen bremst den oberirdischen Verkehr.'],
        zh:['冬季','春季','夏季','秋季','晴天','多云','小雨','暴雨','下雪','大雪','雾','高温','车辆速度','天气与日期','大雪使地面交通放缓。','暴雨使地面交通放缓。']
    };
    const t=i=>(texts[lang]||texts.en)[i];
    const keys=Object.keys(weather);
    const name=code=>t(4+keys.indexOf(code));
    const message=code=>name(code)+' · '+t(code==='snowfall'?14:15);
    function dateFor(year,day){
        const y=Number.isInteger(year)&&year>=1800&&year<=2200?year:2026;
        return new Date(Date.UTC(y,0,1)+Math.max(0,(Number(day)||1)-1)*dayMs);
    }
    function seasonFor(date,latitude){
        return Math.floor(((date.getUTCMonth()+1+(latitude<0?6:0))%12)/3);
    }
    function sample(date,lat,lon){
        const season=seasonFor(date,lat);
        let seed=((date.getTime()/dayMs)|0)^Math.imul(Math.round(lat*100),374761393)^Math.imul(Math.round(lon*100),668265263);
        seed=Math.imul(seed^(seed>>>16),0x45d9f3b);
        seed=Math.imul(seed^(seed>>>16),0x45d9f3b);
        const roll=((seed^(seed>>>16))>>>0)/4294967296;
        const cold=season===0&&Math.abs(lat)>=42;
        const localMonth=(date.getUTCMonth()+(lat<0?6:0))%12;
        const stormDay=4+((date.getUTCFullYear()+Math.round(lat*310+lon*100))>>>0)%18;
        // Seed an event in midwinter and midsummer even in an unusually quiet year.
        const seasonalStorm=(cold&&localMonth===0||season===2&&localMonth===6)&&date.getUTCDate()===stormDay;
        let code='clear';
        if(roll<.055||seasonalStorm)code=cold?'snowfall':'downpour';
        else if(roll<.24)code=cold?'snow':'rain';
        else if(roll<.30)code=season===2?'heat':'fog';
        else if(roll<.54)code='clouds';
        return {code,season};
    }
    let active={code:'clear',season:0},completedDay='clear';
    const details=$('hudWeather');
    const summary=$('weatherSummary');
    const panel=$('weatherPanel');
    function readOrigin(){
        try{
            const origin=JSON.parse(storage.getItem('metroWorld')||'{}').origin;
            if(origin?.length===2&&origin.every(Number.isFinite))return origin;
        }catch{}
        return [14.4378,50.0755];
    }
    function draw(notify=false){
        const previous=active.code;
        const date=dateFor(Number(storage.getItem('metroEra')),s.day);
        const [lon,lat]=readOrigin();
        active=sample(date,lat,lon);
        if(Number(s.day)===1)active.code='clear';
        const {code,season}=active;
        const effect=weather[code];
        const full=new Intl.DateTimeFormat(lang,{dateStyle:'long',timeZone:'UTC'}).format(date);
        const short=new Intl.DateTimeFormat(lang,{day:'numeric',month:'short',timeZone:'UTC'}).format(date);
        summary.textContent=effect.icon+' '+short;
        summary.title=t(13);
        summary.setAttribute('aria-label',full+' · '+t(season)+' · '+name(code));
        const title=document.createElement('strong');
        title.textContent=full;
        const status=document.createElement('span');
        status.textContent=t(season)+' · '+name(code);
        panel.replaceChildren(title,status);
        for(const [kind,factor] of effect.speed.entries()){
            if(factor>=1)continue;
            const info=document.createElement('small');
            info.textContent=metroStops.name(kind)+' · '+t(12)+' −'+Math.round((1-factor)*100)+'%';
            panel.append(info);
        }
        $('weatherOverlay').dataset.weather=code;
        if(notify&&previous!==code&&effect.warning)window.metroEvents?.weather(code);
    }
    function placePanel(){
        if(!details.open)return;
        const overflow=Math.max(0,details.getBoundingClientRect().left+panel.offsetWidth+8-window.innerWidth);
        panel.style.marginLeft=-overflow+'px';
    }
    details.addEventListener('toggle',placePanel);
    window.addEventListener('resize',placePanel);
    document.addEventListener('click',e=>{if(!details.contains(e.target))details.open=false});
    document.addEventListener('startingDistrictClaimed',()=>draw());
    $('day').addEventListener('click',()=>{completedDay=active.code;draw(true)});
    $('lang').addEventListener('change',()=>draw());
    window.metroWeather={
        dateFor,seasonFor,sample,name,message,
        speed:kind=>weather[active.code].speed[kind]||1,
        wear:kind=>kind===3?1:weather[completedDay].wear
    };
    draw();
})();
