(() => {
    const labels = {
        ru:['Новая игра','Продолжить','Открыть карту','Настройки','Начать новую игру? Текущая сессия будет закрыта.','Транспортный симулятор на реальных картах','Режим','Эпоха','Карьера','Песочница','Начать игру','Язык','Персонажи','Эйли','Мия','Пассажирка','Диспетчер','Механик','Следующий кадр','Предыдущий кадр','Пауза слайд-шоу','Запустить слайд-шоу','Закрыть','Трамвай','Автобус','Троллейбус','Метро'],
        en:['New game','Continue','Open map','Settings','Start a new game? The current session will close.','Transport management on real-world maps','Mode','Era','Career','Sandbox','Start game','Language','Characters','Eili','Mia','Passenger','Dispatcher','Mechanic','Next slide','Previous slide','Pause slideshow','Play slideshow','Close','Tram','Bus','Trolleybus','Metro'],
        uk:['Нова гра','Продовжити','Відкрити карту','Налаштування','Почати нову гру? Поточна сесія закриється.','Транспортний симулятор на реальних картах','Режим','Епоха','Кар’єра','Пісочниця','Почати гру','Мова','Персонажі','Ейлі','Мія','Пасажирка','Диспетчер','Механік','Наступний кадр','Попередній кадр','Призупинити слайд-шоу','Запустити слайд-шоу','Закрити','Трамвай','Автобус','Тролейбус','Метро'],
        cs:['Nová hra','Pokračovat','Otevřít mapu','Nastavení','Začít znovu? Uložení bude smazáno.','Dopravní simulátor na skutečných mapách','Režim','Období','Kariéra','Pískoviště','Spustit hru','Jazyk','Postavy','Eili','Mia','Cestující','Dispečerka','Mechanička','Další snímek','Předchozí snímek','Pozastavit prezentaci','Spustit prezentaci','Zavřít','Tramvaj','Autobus','Trolejbus','Metro'],
        pl:['Nowa gra','Kontynuuj','Otwórz mapę','Ustawienia','Zacząć od nowa? Zapis zostanie usunięty.','Symulator transportu na rzeczywistych mapach','Tryb','Epoka','Kariera','Piaskownica','Rozpocznij grę','Język','Postacie','Eili','Mia','Pasażerka','Dyspozytorka','Mechaniczka','Następny slajd','Poprzedni slajd','Wstrzymaj pokaz','Wznów pokaz','Zamknij','Tramwaj','Autobus','Trolejbus','Metro'],
        es:['Nueva partida','Continuar','Abrir mapa','Ajustes','¿Empezar de nuevo? Se borrará la partida.','Simulador de transporte en mapas reales','Modo','Época','Carrera','Modo libre','Empezar partida','Idioma','Personajes','Eili','Mia','Pasajera','Despachadora','Mecánica','Siguiente imagen','Imagen anterior','Pausar presentación','Iniciar presentación','Cerrar','Tranvía','Autobús','Trolebús','Metro'],
        de:['Neues Spiel','Fortsetzen','Karte öffnen','Einstellungen','Neu beginnen? Der Spielstand wird gelöscht.','Verkehrssimulation auf realen Karten','Modus','Epoche','Karriere','Freies Spiel','Spiel starten','Sprache','Figuren','Eili','Mia','Fahrgast','Disponentin','Mechanikerin','Nächstes Bild','Vorheriges Bild','Diashow pausieren','Diashow abspielen','Schließen','Straßenbahn','Bus','Oberleitungsbus','U-Bahn'],
        zh:['新游戏','继续','打开地图','设置','重新开始？存档将被删除。','基于真实地图的交通模拟器','模式','年代','生涯','沙盒','开始游戏','语言','角色','艾莉','米娅','女乘客','调度员','维修技师','下一张','上一张','暂停幻灯片','播放幻灯片','关闭','有轨电车','公交车','无轨电车','地铁']
    };
    const t = i => (labels[lang] || labels.en)[i];
    const menu = $('mainMenu');
    const gallery = $('menuGallery');
    const cast = $('menuCast');
    const carousel = $('menuCarousel');
    const controls = $('menuSlideChoices');
    const images = [...gallery.querySelectorAll('.menuImage')];
    const slides = [
        ['tram','Tatra T3'],
        ['bus','Karosa B732'],
        ['trolley','Škoda 14Tr'],
        ['metro','ČKD 81-71M']
    ];
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let imageIndex = 0, slideIndex = 0, requested = 0, request = 0;
    let playing = !reduceMotion.matches;
    let nextAt = 0, hasSession = storage.getItem('metroSession') === '1';

    function canContinue() {
        if (hasSession || s.day>1 || s.debt>0 || s.depots>0) return true;
        try {
            return Boolean(JSON.parse(storage.getItem('metroWorld') || '{}')?.origin ||
                JSON.parse(storage.getItem('metroFleet') || '[]')?.length);
        } catch {return false}
    }

    function updateSlideLabels() {
        $('menuVehicleType').textContent = t(23+slideIndex);
        $('menuVehicleName').textContent = slides[slideIndex][1];
        for (const [i,button] of [...controls.children].entries()) {
            button.setAttribute('aria-label',t(23+i)+' · '+slides[i][1]);
            if (i===slideIndex) button.setAttribute('aria-current','true');
            else button.removeAttribute('aria-current');
        }
        const label = t(playing ? 20 : 21);
        const playback = $('menuPlayback');
        playback.textContent = playing ? '' : '▶';
        playback.dataset.playing=String(playing);
        playback.setAttribute('aria-label',label);
        playback.title = label;
    }

    function translate() {
        const saved = canContinue();
        $('loadGame').textContent = t(saved ? 1 : 2);
        $('loadGame').classList.toggle('menuActionPrimary',saved);
        $('newGame').classList.toggle('menuActionPrimary',!saved);
        const text = {
            newGame:0, settingsGame:3, menuSubtitle:5, gameModeLabel:6, gameEraLabel:7,
            startGame:10, menuLangLabel:11, menuCastOpen:12, menuCastTitle:12,
            menuEili:13, menuMia:14, menuPassenger:15, menuDispatcher:16, menuMechanic:17
        };
        for (const [id,i] of Object.entries(text)) $(id).textContent=t(i);
        $('gameMode').options[0].textContent=t(8);
        $('gameMode').options[1].textContent=t(9);
        $('menuLang').value=lang;
        for (const [id,i] of [['menuNext',18],['menuPrev',19],['menuCastClose',22]]) {
            $(id).setAttribute('aria-label',t(i));
            $(id).title=t(i);
        }
        $('menuMayor').textContent=lang==='ru'||lang==='uk'?'Елена Вайс':'Elena Weiss';
        $('menuMayorRole').textContent=lang==='ru'||lang==='uk'?'Мэр':'Mayor';
        metroSaves.panel();
        updateSlideLabels();
    }

    function resetClock() {nextAt=performance.now()+6500}

    async function showSlide(index) {
        requested = (index+slides.length)%slides.length;
        const id = ++request;
        resetClock();
        if (requested === slideIndex) return;
        const target = 1-imageIndex;
        const image = images[target];
        image.src = './menu-transport/'+slides[requested][0]+'.webp';
        try {await image.decode()} catch {
            if(id === request) requested=slideIndex;
            return;
        }
        if (id !== request) return;
        images[imageIndex].classList.remove('is-current');
        image.classList.add('is-current');
        imageIndex=target;
        slideIndex=requested;
        updateSlideLabels();
    }

    slides.forEach((_,i)=>{
        const button=document.createElement('button');
        button.type='button';
        button.onclick=()=>showSlide(i);
        controls.append(button);
    });
    $('menuPrev').onclick=()=>showSlide(requested-1);
    $('menuNext').onclick=()=>showSlide(requested+1);
    $('menuPlayback').onclick=()=>{
        playing=!playing;
        resetClock();
        updateSlideLabels();
    };
    carousel.addEventListener('keydown',e=>{
        if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
        e.preventDefault();
        showSlide(requested+(e.key==='ArrowRight'?1:-1));
    });
    reduceMotion.addEventListener('change',e=>{
        playing=!e.matches;
        resetClock();
        updateSlideLabels();
    });
    setInterval(()=>{
        if(menu.hidden||gallery.hidden||document.hidden||!playing)return;
        if(carousel.contains(document.activeElement)||gallery.matches(':hover')){resetClock();return}
        if(performance.now()>=nextAt)showSlide(slideIndex+1);
    },350);

    function showCast(open,{focus=true}={}) {
        if(open)setForm(null);
        cast.hidden=!open;
        gallery.hidden=open;
        $('menuCastOpen').setAttribute('aria-expanded',String(open));
        resetClock();
        if(focus){
            if (open) $('menuCastClose').focus({preventScroll:true});
            else $('menuCastOpen').focus({preventScroll:true});
        }
    }
    $('menuCastOpen').onclick=()=>showCast(cast.hidden);
    $('menuCastClose').onclick=()=>showCast(false);

    function setForm(next) {
        for(const [id,trigger] of [['menuSetup','newGame'],['menuSettings','settingsGame'],['menuSaves','menuSavesOpen']]){
            $(id).hidden=id!==next;
            $(trigger).setAttribute('aria-expanded',String(id===next));
        }
    }
    function toggleForm(id){
        if(!cast.hidden)showCast(false,{focus:false});
        setForm($(id).hidden?id:null);
    }
    $('newGame').onclick=()=>toggleForm('menuSetup');
    $('settingsGame').onclick=()=>toggleForm('menuSettings');
    $('menuSavesOpen').onclick=()=>toggleForm('menuSaves');
    metroSaves.connect();
    $('menuLang').replaceChildren(...Array.from($('lang').options,option=>option.cloneNode(true)));
    $('menuLang').onchange=e=>{
        $('lang').value=e.target.value;
        $('lang').dispatchEvent(new Event('change'));
    };
    $('lang').addEventListener('change',translate);

    function rememberSession() {
        hasSession=true;
        storage.setItem('metroSession','1');
    }
    $('loadGame').onclick=()=>{
        rememberSession();
        menu.hidden=true;
        map?.resize();
    };
    function openMenu() {
        menu.hidden=false;
        translate();
        showCast(false,{focus:false});
        setForm(null);
        resetClock();
        $(canContinue()?'loadGame':'newGame').focus({preventScroll:true});
    }
    $('menuOpen').onclick=openMenu;
    $('startGame').onclick=()=>{
        if(canContinue()&&!confirm(t(4)))return;
        metroSaves.autosave();
        for(const k of metroSaves.keys)storage.setItem(k,'');
        storage.setItem('metroMode',$('gameMode').value);
        storage.setItem('metroEra',$('gameEra').value);
        storage.setItem('metroStart','1');
        rememberSession();
        location.reload();
    };
    menu.addEventListener('keydown',e=>{
        if(e.key==='Escape'){
            if(!cast.hidden)showCast(false);
            else if(!$('menuSetup').hidden){setForm(null);$('newGame').focus()}
            else if(!$('menuSettings').hidden){setForm(null);$('settingsGame').focus()}
            else if(!$('menuSaves').hidden){setForm(null);$('menuSavesOpen').focus()}
            else if(canContinue())$('loadGame').click();
            e.preventDefault();
        }else if(e.key==='Tab'){
            const active=document.activeElement;
            const focusable=[...menu.querySelectorAll('button,select')].filter(el=>el.offsetWidth&&!el.disabled);
            const first=focusable.at(0),last=focusable.at(-1);
            if(e.shiftKey&&active===first){e.preventDefault();last?.focus()}
            else if(!e.shiftKey&&active===last){e.preventDefault();first?.focus()}
        }
    });

    if (storage.getItem('metroStart')==='1'){
        storage.setItem('metroStart','');
        rememberSession();
        menu.hidden=true;
    } else openMenu();

    const minutesPerDay=1440;
    const savedMinutes=Number(storage.getItem('metroClock')||360);
    let minutes=Number.isFinite(savedMinutes)&&savedMinutes>=0&&savedMinutes<minutesPerDay?savedMinutes:360;
    const speed=$('simSpeed');
    const currentSpeed=()=>menu.hidden&&!document.hidden?Number(speed.value)||0:0;
    let previousFrame=performance.now();
    document.addEventListener('visibilitychange',()=>{previousFrame=performance.now()});
    function drawClock(minute){
        $('clock').textContent=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
        storage.setItem('metroClock',String(minute));
    }
    drawClock(Math.floor(minutes));
    window.metroPassengers?.clock();

    function frame(now){
        const dt=Math.min(.25,Math.max(0,(now-previousFrame)/1000));
        previousFrame=now;
        const fleet=window.metroFleetLive;
        let remaining=dt*currentSpeed();
        if(remaining===0)fleet?.advance(now,0);
        while(remaining>0){
            // Apply each minute's demand and dispatch rules before simulating the next one.
            const nextMinute=Math.floor(minutes)+1;
            const step=Math.min(remaining,nextMinute-minutes);
            fleet?.advance(now,step);
            minutes+=step;
            remaining-=step;
            if(minutes===nextMinute){
                minutes=nextMinute%minutesPerDay;
                drawClock(minutes);
                if(minutes===0)$('day').click();
                window.metroPassengers?.clock();
                if(!currentSpeed())break;
            }
        }
        fleet?.draw(dt,currentSpeed()>0);
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
