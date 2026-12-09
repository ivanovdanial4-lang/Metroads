(() => {
    if (!map) return;
    const words = {
        ru:['Строительство','Выбрать стартовый район','Остановки','Маршруты','Районы','Транспорт','Трамвайный путь','Проложить рельсы','Использовать существующие','Готово','Отменить маршрут','Отменить шаг','Сохранить маршрут','Выберите город и переместите карту к месту старта. Первый район бесплатный.','Поставьте остановки, проложите маршрут или купите соседний район.','Кликните по карте, чтобы поставить остановку. Клик по существующей добавит платформу выбранного транспорта.','Платформа добавлена к остановке','Эта остановка уже принимает выбранный транспорт.','Выберите остановки нужного типа на карте по порядку.','Можно кликать между остановками, чтобы проложить изгибы рельсов.','Выбрано остановок','Соседние районы выделены на карте. Нажмите на район, чтобы купить его.','Строительство доступно в ваших районах.','На этой остановке нет платформы выбранного транспорта. Добавьте её в разделе «Остановки».','Недостаточно средств.','Остановка построена','Район куплен','Сохранено','Депо','Нажмите на карту в одном из ваших районов.','Депо построено','Цена платформы','Построение маршрута…','Последней точкой должна быть остановка.','Маршрут должен проходить внутри ваших районов.','Остановки автобуса и троллейбуса должны быть рядом с дорогой.','Сервис прокладки дорог недоступен. Попробуйте ещё раз.','Не удалось найти путь по существующим рельсам.'],
        en:['Construction','Claim starting district','Stops','Routes','Districts','Transport','Tram tracks','Build tracks','Use existing tracks','Done','Cancel route','Undo step','Save route','Choose a city and move the map to your starting location. The first district is free.','Place stops, build a route, or claim a neighboring district.','Click the map to place a stop. Click an existing stop to add a platform for the selected transport.','Platform added to the stop','This stop already supports the selected transport.','Select stops for this transport in order.','Click between stops to add bends in the track.','Selected stops','Neighboring districts are highlighted. Click a district to buy it.','Build inside your districts.','This stop needs a platform for the selected transport. Add one under Stops.','Insufficient funds.','Stop built','District purchased','Route saved','Depot','Click inside one of your districts.','Depot built','Price per platform','Finding route…','The last point must be at a stop.','The route must stay inside your districts.','Bus and trolleybus stops must be near a road.','Road routing is unavailable. Try again.','Could not route on existing tram tracks.'],
        uk:['Будівництво','Обрати початковий район','Зупинки','Маршрути','Райони','Транспорт','Трамвайна колія','Прокласти колію','Використати наявну','Готово','Скасувати маршрут','Скасувати крок','Зберегти маршрут','Оберіть місто й перемістіть карту до місця старту. Перший район безплатний.','Поставте зупинки, прокладіть маршрут або придбайте сусідній район.','Натисніть на карту, щоб поставити зупинку. Натисніть на наявну зупинку, щоб додати платформу.','Платформу додано','Зупинка вже підтримує цей транспорт.','Оберіть зупинки цього транспорту по черзі.','Натискайте між зупинками, щоб додати вигини колії.','Обрано зупинок','Натисніть на виділений сусідній район, щоб придбати його.','Будуйте у своїх районах.','На цій зупинці потрібна платформа для обраного транспорту. Додайте її в розділі «Зупинки».','Недостатньо коштів.','Зупинку побудовано','Район придбано','Маршрут збережено','Депо','Натисніть у своєму районі.','Депо побудовано','Ціна платформи','Пошук маршруту…','Остання точка має бути зупинкою.','Маршрут має проходити вашими районами.','Зупинки автобусів і тролейбусів мають бути біля дороги.','Сервіс пошуку доріг недоступний. Спробуйте ще раз.','Не знайдено шлях наявною колією.'],
        cs:['Stavba','Vybrat výchozí oblast','Zastávky','Trasy','Oblasti','Doprava','Tramvajová trať','Postavit koleje','Použít stávající','Hotovo','Zrušit trasu','Zpět','Uložit trasu',"Vyberte město a přesuňte mapu na výchozí místo. První oblast je zdarma.","Postavte zastávky, vytvořte trasu nebo kupte sousední oblast.","Klikněte na mapu pro novou zastávku. Kliknutím na existující zastávku přidáte nástupiště.","Nástupiště přidáno","Zastávka už tento druh dopravy podporuje.","Vyberte odpovídající zastávky v pořadí.","Kliknutím mezi zastávkami můžete přidat oblouky.","Vybrané zastávky","Kliknutím na zvýrazněnou sousední oblast ji koupíte.","Stavte ve vlastních oblastech.","Tuto zastávku je třeba doplnit o nástupiště pro vybranou dopravu.","Nedostatek peněz.","Zastávka postavena","Oblast zakoupena","Trasa uložena","Depo","Klikněte ve své oblasti.","Depo postaveno","Cena nástupiště","Hledání trasy…","Poslední bod musí být zastávka.","Trasa musí zůstat ve vašich oblastech.","Autobusové a trolejbusové zastávky musí být u silnice.","Vyhledávání silnic není dostupné. Zkuste to znovu.","Trasu po stávajících kolejích se nepodařilo najít."],
        pl:['Budowa','Wybierz obszar startowy','Przystanki','Trasy','Dzielnice','Transport','Tory tramwajowe','Zbuduj tory','Użyj istniejących','Gotowe','Anuluj trasę','Cofnij krok','Zapisz trasę',"Wybierz miasto i przesuń mapę na miejsce startu. Pierwsza dzielnica jest darmowa.","Zbuduj przystanki, wyznacz trasę lub kup sąsiednią dzielnicę.","Kliknij mapę, by zbudować przystanek. Kliknij istniejący przystanek, by dodać peron.","Dodano peron","Przystanek już obsługuje ten transport.","Wybierz po kolei pasujące przystanki.","Klikaj między przystankami, by dodać zakręty torów.","Wybrane przystanki","Kliknij wyróżnioną sąsiednią dzielnicę, by ją kupić.","Buduj w swoich dzielnicach.","Dodaj na tym przystanku peron dla wybranego transportu.","Brak środków.","Zbudowano przystanek","Kupiono dzielnicę","Zapisano trasę","Zajezdnia","Kliknij w swojej dzielnicy.","Zbudowano zajezdnię","Cena peronu","Wyszukiwanie trasy…","Ostatnim punktem musi być przystanek.","Trasa musi przebiegać przez twoje dzielnice.","Przystanki autobusowe i trolejbusowe muszą być przy drodze.","Wyznaczanie dróg niedostępne. Spróbuj ponownie.","Brak trasy po istniejących torach."],
        es:['Construcción','Elegir distrito inicial','Paradas','Rutas','Distritos','Transporte','Vía de tranvía','Construir vías','Usar vías existentes','Listo','Cancelar ruta','Deshacer paso','Guardar ruta',"Elige una ciudad y centra el mapa en tu punto de partida. El primer distrito es gratis.","Coloca paradas, crea una ruta o compra un distrito vecino.","Pulsa el mapa para crear una parada. Pulsa una parada existente para añadir una plataforma.","Plataforma añadida","La parada ya admite este transporte.","Selecciona las paradas compatibles por orden.","Pulsa entre paradas para añadir curvas a la vía.","Paradas seleccionadas","Pulsa un distrito vecino resaltado para comprarlo.","Construye dentro de tus distritos.","Añade una plataforma para este transporte a la parada.","Fondos insuficientes.","Parada construida","Distrito comprado","Ruta guardada","Depósito","Pulsa dentro de uno de tus distritos.","Depósito construido","Precio por plataforma","Buscando ruta…","El último punto debe ser una parada.","La ruta debe quedar dentro de tus distritos.","Las paradas de autobús y trolebús deben estar cerca de una carretera.","Servicio de rutas por carretera no disponible. Inténtalo otra vez.","No hay ruta por las vías existentes."],
        de:['Bauen','Startgebiet wählen','Haltestellen','Routen','Gebiete','Verkehrsmittel','Straßenbahngleise','Gleise bauen','Vorhandene nutzen','Fertig','Route abbrechen','Schritt zurück','Route speichern',"Wähle eine Stadt und verschiebe die Karte zum Startort. Das erste Gebiet ist kostenlos.","Baue Haltestellen, lege eine Route an oder kaufe ein Nachbargebiet.","Klicke auf die Karte für eine neue Haltestelle oder auf eine vorhandene für einen weiteren Bahnsteig.","Bahnsteig hinzugefügt","Die Haltestelle unterstützt dieses Verkehrsmittel bereits.","Wähle passende Haltestellen der Reihe nach.","Klicke zwischen Haltestellen, um Gleiskurven zu setzen.","Ausgewählte Haltestellen","Klicke auf ein markiertes Nachbargebiet, um es zu kaufen.","Baue in deinen Gebieten.","Füge dieser Haltestelle einen Bahnsteig für dieses Verkehrsmittel hinzu.","Nicht genügend Geld.","Haltestelle gebaut","Gebiet gekauft","Route gespeichert","Depot","Klicke in eines deiner Gebiete.","Depot gebaut","Preis pro Bahnsteig","Route wird gesucht…","Der letzte Punkt muss eine Haltestelle sein.","Die Route muss in deinen Gebieten verlaufen.","Bus- und Obushaltestellen müssen nahe an einer Straße liegen.","Straßenrouten sind nicht verfügbar. Versuche es erneut.","Keine Route auf vorhandenen Gleisen gefunden."],
        zh:['建设','选择起始区域','车站','路线','区域','交通方式','有轨电车轨道','铺设轨道','使用现有轨道','完成','取消路线','撤销一步','保存路线',"选择城市并将地图移至起点。首个区域免费。","建造车站、规划路线或购买相邻区域。","点击地图建站。点击已有车站可添加所选交通方式的站台。","站台已添加","该站已支持所选交通方式。","依次选择合适的车站。","点击两站之间可添加轨道弯道。","已选车站","点击高亮的相邻区域即可购买。","请在已拥有的区域内建设。","请为此站添加所选交通方式的站台。","资金不足。","车站已建成","区域已购买","路线已保存","车库","点击已拥有的区域。","车库已建成","每个站台的价格","正在寻找路线…","最后一个点必须是车站。","路线必须位于已拥有的区域内。","公交和无轨电车站须靠近道路。","道路规划暂不可用，请重试。","无法沿现有轨道规划路线。"]
    };
    const removalText={
        ru:['Удалить','Нажмите на остановку, депо или номер маршрута.','Выберите значок объекта на карте.','Объект удалён','Удалить остановку','Маршруты, которые изменятся','Маршруты, которые закроются','Удалить депо','Вместимость парка','Удалить маршрут'],
        en:['Remove','Click a stop, depot, or route badge.','Choose an object on the map.','Object removed','Remove stop','Routes that will change','Routes that will close','Remove depot','Fleet capacity','Remove route'],
        uk:['Видалити','Натисніть на зупинку, депо або номер маршруту.','Оберіть об’єкт на карті.','Об’єкт видалено','Видалити зупинку','Маршрути, які зміняться','Маршрути, які закриються','Видалити депо','Місткість парку','Видалити маршрут'],
        cs:['Odstranit','Klikněte na zastávku, depo nebo číslo trasy.','Vyberte objekt na mapě.','Objekt odstraněn','Odstranit zastávku','Změněné trasy','Zrušené trasy','Odstranit depo','Kapacita vozového parku','Odstranit trasu'],
        pl:['Usuń','Kliknij przystanek, zajezdnię lub numer trasy.','Wybierz obiekt na mapie.','Obiekt usunięty','Usuń przystanek','Trasy, które się zmienią','Trasy, które zostaną zamknięte','Usuń zajezdnię','Pojemność floty','Usuń trasę'],
        es:['Eliminar','Pulsa una parada, un depósito o un número de ruta.','Selecciona un objeto en el mapa.','Objeto eliminado','Eliminar parada','Rutas que cambiarán','Rutas que se cerrarán','Eliminar depósito','Capacidad de la flota','Eliminar ruta'],
        de:['Entfernen','Klicke auf eine Haltestelle, ein Depot oder eine Routennummer.','Wähle ein Objekt auf der Karte.','Objekt entfernt','Haltestelle entfernen','Routen, die sich ändern','Routen, die geschlossen werden','Depot entfernen','Flottenkapazität','Route entfernen'],
        zh:['删除','点击车站、车库或线路编号。','请在地图上选择一个对象。','对象已删除','删除车站','将更改的线路','将关闭的线路','删除车库','车队容量','删除线路']
    };
    const t = i => i>=38 ? (removalText[lang]||removalText.en)[i-38] : words[lang]?.[i]??words.en[i];
    const extensionHints={
        ru:['Добавьте остановки от первой остановки маршрута.','Добавьте остановки от последней остановки маршрута.'],
        en:['Add stops outward from the first stop.','Add stops outward from the last stop.'],
        uk:['Додайте зупинки від першої зупинки маршруту.','Додайте зупинки від останньої зупинки маршруту.'],
        cs:['Přidávejte zastávky od první zastávky.','Přidávejte zastávky od poslední zastávky.'],
        pl:['Dodawaj przystanki od pierwszego przystanku.','Dodawaj przystanki od ostatniego przystanku.'],
        es:['Añade paradas a partir de la primera.','Añade paradas a partir de la última.'],
        de:['Füge Haltestellen ab der ersten Haltestelle hinzu.','Füge Haltestellen ab der letzten Haltestelle hinzu.'],
        zh:['从首站向外添加车站。','从末站向外添加车站。']
    };
    const cost = {district:3000000,platform:50000,depot:1000000,track:2000};
    const states = {stop:2,route:3,buy:4,depot:28,remove:38};
    const bar = $('buildbar');
    const transport = $('routeType');
    const rails = $('railMode');
    const {colors,kinds} = metroStops;
    const type = () => Number(transport.value);
    const freeRail = () => type() === 1 && rails.value === 'new';
    const w = {origin:null,owned:[],stops:[],stopTypes:[],routes:[]};
    try { Object.assign(w,JSON.parse(storage.getItem('metroWorld') || '{}')); } catch {}
    w.stopTypes ??= [];

    let mode = '', draft = [], bends = [], editing = -1, extension;
    let routeFeatures = [], used = new Map(), routesDirty = true;
    let previewTimer, previewSeq = 0, pending, notice;
    const fc = features => ({type:'FeatureCollection',features});
    const feature = (type,coordinates,properties) => ({type:'Feature',geometry:{type,coordinates},properties});
    const draftPath = (ids=draft, routeBends=bends) => ids.flatMap((id,i)=>[...(routeBends[i]||[]),w.stops[id]]);
    const canSave = () => new Set(draft).size>=2 && (!extension || draft.length>extension.length);
    const canUndo = () => draft.length>(extension?.length||0) || Boolean(bends[draft.length]?.length);

    function reversed(ids, routeBends) {
        // Each bend list belongs to the leg that arrives at its stop.
        return {
            ids:[...ids].reverse(),
            bends:ids.map((_,i)=>i ? [...(routeBends[ids.length-i]||[])].reverse() : [])
        };
    }
    const key = (x,y) => x+','+y;
    const steps = () => [5/(111.32*Math.max(.05,Math.cos(w.origin[1]*Math.PI/180))),5/111.32];
    const save = () => storage.setItem('metroWorld',JSON.stringify(w));

    function cell(p) {
        const [dx,dy] = steps();
        return [Math.floor((p[0]-w.origin[0])/dx+.5),Math.floor((p[1]-w.origin[1])/dy+.5)];
    }
    function polygon(x,y) {
        const [dx,dy] = steps(), a=w.origin[0]+(x-.5)*dx, b=w.origin[1]+(y-.5)*dy;
        return [[a,b],[a+dx,b],[a+dx,b+dy],[a,b+dy],[a,b]];
    }
    function neighbors() {
        const result = new Set();
        for (const k of w.owned) {
            const [x,y] = k.split(',').map(Number);
            for (const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) {
                const next = key(x+a,y+b);
                if (!w.owned.includes(next)) result.add(next);
            }
        }
        return [...result];
    }

    function syncControls() {
        $('map').classList.toggle('constructionActive',Boolean(mode)&&!bar.hidden);
        $('map').classList.toggle('deletingObjects',mode==='remove'&&!bar.hidden);
        $('buildTitle').textContent = t(states[mode] ?? 0);
        $('districtCount').textContent = t(4)+' '+w.owned.length+' · '+t(2)+' '+w.stops.filter(Boolean).length;
        $('buildChoices').hidden = Boolean(mode);
        $('buildControls').hidden = !mode;
        $('select').hidden = Boolean(w.origin);
        for (const id of ['buildStop','buildRoute','buyDistrict','removeObject']) $(id).hidden = !w.origin;
        $('buildTransport').hidden = mode!=='stop' && mode!=='route' && mode!=='depot';
        $('buildRail').hidden = mode!=='route' || type()!==1;
        transport.disabled = editing>=0 || Boolean(pending);
        rails.disabled = Boolean(pending);
        $('buildProgress').hidden = mode!=='route';
        $('buildProgress').textContent = t(20)+' '+draft.length;
        $('undoStop').hidden = mode!=='route' || !canUndo();
        $('undoStop').disabled = Boolean(pending);
        $('finishRoute').hidden = mode!=='route';
        $('finishRoute').disabled = Boolean(pending) || !canSave();
        $('cancelBuild').textContent = t(mode==='route' ? 10 : 9);
        syncCost();
        const fallback = !w.origin ? 13 : mode==='route' ? 18 : mode==='stop' ? 15 : mode==='buy' ? 21 : mode==='depot' ? 29 : mode==='remove' ? 39 : 14;
        const hint = $('buildHint');
        hint.dataset.tone = notice?.tone || '';
        // Avoid announcing the same hint again while dragging the route preview.
        const guidance=extension
            ? (extensionHints[lang]||extensionHints.en)[extension.fromStart?0:1]
            : t(fallback);
        const message = notice ? t(notice.key)+(notice.detail ? ' · '+notice.detail : '') :
            guidance+(mode==='route' && freeRail() ? ' '+t(19) : '');
        if (hint.textContent!==message) hint.textContent = message;
    }

    function trackPrice(points) {
        return Math.max(0,Math.round(metroRail.length(points)*cost.track)-(w.routes[editing]?.paidTrack||0));
    }

    function syncCost(trackPath) {
        const label=$('buildCost');
        const fixed=mode==='stop'?cost.platform:mode==='buy'?cost.district:mode==='depot'?cost.depot:null;
        const path=mode==='route' && freeRail() ? trackPath||[...draftPath(),...(bends[draft.length]||[])] : [];
        const price=path.length>1?trackPrice(path):fixed;
        label.hidden=price===null;
        label.textContent=price===null?'':(path.length>1?t(7)+' · ':mode==='stop'?t(31)+' · ':'')+money(price);
    }

    function setNotice(key,tone='',detail='') {
        notice = {key,tone,detail};
        syncControls();
    }

    function clearPreview() {
        clearTimeout(previewTimer);
        previewSeq++;
        map.getSource('routePreview')?.setData(fc([]));
    }

    function draw() {
        clearPreview();
        syncControls();
        if (!map.getSource('districts')) return;
        const districts = w.origin ? [...w.owned,...neighbors()].map(k =>
            feature('Polygon',[polygon(...k.split(',').map(Number))],{owned:w.owned.includes(k)?1:0})) : [];
        map.getSource('districts').setData(fc(districts));
        if (routesDirty) {
            used = metroStops.usedModes(w.routes);
            routeFeatures = metroRouteOverlaps.split(w.routes,w.stops).map(({route,points,style,offset,routeIds}) =>
                feature('LineString',points,{color:route.color||colors[route.type],metro:route.type===3?1:0,
                    number:route.number,style,offset,routeIds}));
            routesDirty = false;
        }
        const selected = new Set(draft);
        const stops = w.stops.flatMap((point,id) => {
            if(!point)return [];
            const mask = metroStops.mask(metroStops.modes(w.stopTypes[id],used.get(id)));
            return feature('Point',point,{id,mask,chosen:selected.has(id)});
        });
        map.getSource('stops').setData(fc(stops));
        const preview = draft.length>1 ? [feature('LineString',draftPath(),{color:'#fff',style:'normal'})] : [];
        map.getSource('routes').setData(fc([...routeFeatures,...preview]));
    }

    function init() {
        for (const id of ['districts','stops','routes','routePreview']) map.addSource(id,{type:'geojson',data:fc([])});
        const districtColor=['case',['==',['get','owned'],1],'#2ee695','#d5a34b'];
        map.addLayer({id:'district-fill',type:'fill',source:'districts',paint:{'fill-color':districtColor,'fill-opacity':.20}});
        map.addLayer({id:'district-border',type:'line',source:'districts',paint:{'line-color':districtColor,'line-width':2}});
        const line=(id,filter,paint)=>map.addLayer({id,type:'line',source:'routes',filter,layout:{'line-join':'round'},
            paint:{'line-color':['get','color'],'line-width':5,...paint}});
        const style=s=>['==',['get','style'],s];
        line('route-lines',['all',style('normal'),['!=',['get','metro'],1]]);
        line('metro-lines',['all',style('normal'),['==',['get','metro'],1]],{'line-dasharray':[2,2]});
        line('route-crossings',style('crossing'),{'line-dasharray':[.9,.65]});
        line('route-shared',style('shared'),{'line-width':4,'line-offset':['get','offset'],'line-dasharray':[1.4,.85]});
        if(map.getStyle().glyphs)map.addLayer({id:'route-labels',type:'symbol',source:'routes',filter:['has','number'],
            layout:{'symbol-placement':'line','text-field':['get','number'],'text-size':13,'symbol-spacing':180},
            paint:{'text-color':['get','color'],'text-halo-color':'#ffffff','text-halo-width':2}});
        map.addLayer({id:'route-preview',type:'line',source:'routePreview',
            paint:{'line-color':['get','color'],'line-width':4,'line-dasharray':[2,2]}});
        map.addLayer({id:'stop-points',type:'circle',source:'stops',paint:{
            'circle-radius':['case',['get','chosen'],14,6],
            'circle-color':['case',['get','chosen'],'#83dbc2','#e1e8ed'],
            'circle-stroke-color':'#17212b','circle-stroke-width':2
        }});
        metroStops.addIcons(map);
        map.addLayer({id:'stop-icons',type:'symbol',source:'stops',filter:['>', ['get','mask'],0],layout:{
            'icon-image':['concat','platforms-',['to-string',['get','mask']]],
            'icon-size':['interpolate',['linear'],['zoom'],10,.72,15,1],
            'icon-allow-overlap':true,'icon-ignore-placement':true
        }});
        draw();
    }

    function refresh() {
        const current = type(), track = rails.value || 'new';
        transport.replaceChildren(...kinds.map(i=>new Option(metroStops.name(i),i)));
        transport.value = kinds.includes(current) ? current : 0;
        rails.replaceChildren(new Option(t(7),'new'),new Option(t(8),'existing'));
        rails.value = track;
        for (const [id,i] of Object.entries({select:1,buildStop:2,buildRoute:3,buyDistrict:4,
            removeObject:38,buildTransportLabel:5,buildRailLabel:6,undoStop:11,finishRoute:12})) $(id).textContent=t(i);
        syncControls();
    }

    function begin(next) {
        pending?.abort();
        pending = null;
        mode = next;
        editing = -1;
        extension = undefined;
        draft = [];
        bends = [];
        notice = null;
        if(next) {
            bar.hidden = false;
            window.metroServiceMap?.close();
        }
        draw();
    }

    function buildStop(point, district, hit) {
        // Preserve the existing station ID even if the click lands on the side of its icon.
        const nearby = w.stops[hit] ? hit : w.stops.findIndex(p=>p&&metroRail.dist(p,point)<8);
        const exists = nearby>=0;
        const id = exists ? nearby : w.stops.length;
        if (!w.owned.includes(exists ? key(...cell(w.stops[id])) : district)) return setNotice(22,'error');
        const prior = metroStops.modes(w.stopTypes[id],used.get(id));
        if (prior.includes(type())) return setNotice(17);
        if (s.cash<cost.platform) return setNotice(24,'error');
        s.cash -= cost.platform;
        if (!exists) w.stops.push(point);
        w.stopTypes[id] = [...prior,type()].sort((a,b)=>a-b);
        save();
        render();
        setNotice(exists ? 16 : 25,'success',metroStops.name(type()));
        draw();
        document.dispatchEvent(new Event('stopsChanged'));
    }

    function routeWithoutStop(route,retained) {
        const ids=retained.map(i=>route.ids[i]);
        if(new Set(ids).size<2)return {ids,deleted:true};
        const changes={ids,revision:(route.revision||0)+1};
        if(route.type===1 && (route.railMode==='new'||(route.railMode==null&&Array.isArray(route.bends)))){
            const routeBends=route.bends||[];
            changes.bends=retained.map((index,i)=>{
                const leg=[];
                if(i===0)return leg;
                for(let j=retained[i-1]+1;j<=index;j++){
                    leg.push(...(routeBends[j]||[]));
                    if(j<index && w.stops[route.ids[j]])leg.push(w.stops[route.ids[j]]);
                }
                return leg;
            });
            changes.path=draftPath(ids,changes.bends);
        }else if(route.type===3){
            changes.path=ids.map(id=>w.stops[id]);
        }else if(route.path && (retained[0]!==0 || retained.at(-1)!==route.ids.length-1)){
            // Keep the existing street or rail alignment between the new terminals.
            const g=metroMotion.build(route.path,route.ids.map(id=>w.stops[id]),metroRail.dist);
            const first=g?.stopPositions[retained[0]],last=g?.stopPositions[retained.at(-1)];
            if(first!=null && last!=null && last>first){
                changes.path=[metroMotion.sample(g,first,1).point,
                    ...g.p.filter((_,i)=>g.d[i]>first&&g.d[i]<last),metroMotion.sample(g,last,1).point];
            }
        }
        return changes;
    }

    function removeStop(id){
        if(!w.stops[id])return;
        const changes=[];
        for(const [index,route] of w.routes.entries()){
            if(route.deleted||!route.ids.includes(id))continue;
            const retained=route.ids.flatMap((stop,i)=>stop!==id&&w.stops[stop]?[i]:[]);
            changes.push({index,update:routeWithoutStop(route,retained)});
        }
        const closed=changes.filter(item=>item.update.deleted);
        const shortened=changes.filter(item=>!item.update.deleted);
        const names=items=>items.map(({index})=>w.routes[index].number).join(', ');
        let prompt=t(42)+' '+(id+1)+'?';
        if(shortened.length)prompt+='\n'+t(43)+' · '+names(shortened);
        if(closed.length)prompt+='\n'+t(44)+' · '+names(closed);
        if(!confirm(prompt))return;

        // Stop numbers are also stored by vehicles, the event log, and passenger queues.
        w.stops[id]=null;
        w.stopTypes[id]=null;
        if(s.queues)s.queues[id]=0;
        for(const {index,update} of changes)Object.assign(w.routes[index],update);
        routesDirty=true;
        save();render();draw();setNotice(41,'success');
        for(const {index} of closed)document.dispatchEvent(new CustomEvent('lineRemoved',{detail:index}));
        document.dispatchEvent(new Event('stopsChanged'));
        document.dispatchEvent(new Event('routesChanged'));
    }

    function removeDepot(index){
        if(!s.depotPositions?.[index])return;
        const before=metroDepots.capacity(s);
        const next={...s};
        if(!metroDepots.remove(next,index))return;
        const prompt=t(45)+' '+(index+1)+' · '+metroDepots.name(s.depotKinds[index])+'?\n'+t(46)+' · '+before+' → '+metroDepots.capacity(next);
        if(!confirm(prompt))return;
        metroDepots.remove(s,index);
        render();setNotice(41,'success');
        document.dispatchEvent(new Event('depotRemoved'));
        document.dispatchEvent(new Event('fleetRefresh'));
    }

    async function roadPath(points, signal) {
        const url='https://router.project-osrm.org/route/v1/driving/'+points.map(p=>p.join(',')).join(';')+
            '?overview=full&geometries=geojson&steps=false';
        const response=await fetch(url,{signal});
        if(!response.ok)throw Error('Routing unavailable');
        return response.json();
    }

    async function finishRoute() {
        if(pending || !canSave()) return;
        if(freeRail() && bends[draft.length]?.length) return setNotice(33,'error');
        const {ids,bends:finalBends}=extension?.fromStart ? reversed(draft,bends) : {ids:[...draft],bends};
        const kind=type(), track=rails.value, free=freeRail();
        if(ids.some(id=>!metroStops.supports(w.stopTypes[id],kind,used.get(id)))) return setNotice(23,'error');
        const points=ids.map(id=>w.stops[id]);
        const request=new AbortController();
        pending=request;
        setNotice(32);
        let error=kind===1 ? 37 : 36;
        try {
            let path=points;
            if(free) path=draftPath(ids,finalBends);
            else if(kind===1) path=await metroRail.route(points);
            else if(kind!==3){
                const result=await roadPath(points,request.signal);
                path=result.routes?.[0]?.geometry?.coordinates;
                if(result.waypoints?.some(p=>p.distance>80)){error=35;throw Error('Stops too far from roads')}
            }
            if(pending!==request) return;
            if(!path || path.length<2)throw Error('Empty path');
            if(!metroRail.inside(path,p=>w.owned.includes(key(...cell(p))))){
                error=34;
                throw Error('Route leaves districts');
            }
            const previous=w.routes[editing];
            let trackCost=previous?.paidTrack||0;
            if(free){
                const price=trackPrice(path);
                if(s.cash<price){error=24;throw Error('Insufficient funds')}
                if(price && !confirm(t(12)+' · '+money(price))){notice=null;return}
                s.cash-=price;
                trackCost+=price;
                render();
            }
            const data={type:kind,ids,path,railMode:kind===1?track:undefined,bends:free?finalBends:undefined,
                paidTrack:trackCost,revision:(previous?.revision||0)+1};
            const index=previous?editing:w.routes.length;
            if(previous)Object.assign(previous,data);
            else w.routes.push(data);
            metroLineIdentity.assign(w.routes);
            routesDirty=true;
            save();
            pending=null;
            begin('');
            setNotice(27,'success',w.routes[index].number);
            if(!previous)document.dispatchEvent(new CustomEvent('routeBuilt',{detail:{index,number:w.routes[index].number}}));
            document.dispatchEvent(new Event('routesChanged'));
        } catch {
            if(pending===request) setNotice(error,'error');
        } finally {
            if(pending===request) {
                pending=null;
                draw();
            }
        }
    }

    map.on('click',e=>{
        if(!$('mainMenu').hidden) return;
        if(!mode || bar.hidden) {
            document.dispatchEvent(new CustomEvent('metroMapInspect',{detail:e}));
            return;
        }
        if(!w.origin || pending) return;
        const p=[e.lngLat.lng,e.lngLat.lat], district=key(...cell(p));
        if(mode==='buy'){
            if(!neighbors().includes(district)) return setNotice(21,'error');
            if(s.cash<cost.district) return setNotice(24,'error');
            s.cash-=cost.district;
            w.owned.push(district);
            render();save();draw();setNotice(26,'success');
            document.dispatchEvent(new Event('districtBought'));
        } else if(mode==='stop'){
            buildStop(p,district,metroStops.hit(map,e.point));
        } else if(mode==='remove'){
            const depot=e.originalEvent?.target?.closest?.('[data-depot-index]');
            if(depot)return removeDepot(Number(depot.dataset.depotIndex));
            if(map.getLayer('metroVolumes')){
                const part=map.queryRenderedFeatures(e.point,{layers:['metroVolumes']})
                    .find(feature=>feature.properties.depotIndex!=null);
                if(part)return removeDepot(Number(part.properties.depotIndex));
            }
            const id=metroStops.hit(map,e.point);
            if(id!==null)removeStop(id);
            else setNotice(40);
        } else if(mode==='depot'){
            if(!w.owned.includes(district)) return setNotice(22,'error');
            if(s.cash<cost.depot) return setNotice(24,'error');
            s.cash-=cost.depot;
            metroDepots.add(s,p,type());
            render();begin('');setNotice(30,'success');
            document.dispatchEvent(new Event('depotBuilt'));
        } else {
            const id=metroStops.hit(map,e.point);
            if(!w.stops[id]){
                if(freeRail() && draft.length && w.owned.includes(district)){
                    (bends[draft.length]||=[]).push(p);
                    notice=null;
                    draw();
                    showPreview([w.stops[draft.at(-1)],...bends[draft.length]]);
                }
                return;
            }
            if(!metroStops.supports(w.stopTypes[id],type(),used.get(id))) return setNotice(23,'error');
            if(draft.at(-1)!==id){
                draft.push(id);
                notice=null;
                draw();
            }
        }
    });

    function showPreview(path) {
        map.getSource('routePreview')?.setData(fc([feature('LineString',path,{color:colors[type()]})]));
    }
    map.on('mousemove',e=>{
        if(bar.hidden || pending || mode!=='route' || !draft.length) return;
        const p=[e.lngLat.lng,e.lngLat.lat];
        const start=(freeRail() ? bends[draft.length]?.at(-1) : null)||w.stops[draft.at(-1)];
        const seq=++previewSeq;
        showPreview([start,p]);
        clearTimeout(previewTimer);
        if(freeRail())syncCost([...draftPath(),...(bends[draft.length]||[]),p]);
        if(type()===0 || type()===2) previewTimer=setTimeout(async()=>{
            try {
                const result=await roadPath(extension?.fromStart?[p,start]:[start,p]);
                const path=result.routes?.[0]?.geometry?.coordinates;
                if(seq===previewSeq && mode==='route' && !bar.hidden && !pending && path) showPreview(path);
            } catch {}
        },700);
    });

    $('select').onclick=()=>{
        if(w.origin)return;
        const center=map.getCenter();
        w.origin=[center.lng,center.lat];
        w.owned=['0,0'];
        save();draw();
        document.dispatchEvent(new Event('startingDistrictClaimed'));
        if(map.getZoom()<14)map.easeTo({zoom:14});
    };
    for(const [id,next] of [['buildStop','stop'],['buildRoute','route'],['buyDistrict','buy'],['removeObject','remove']]) $(id).onclick=()=>begin(next);
    $('cancelBuild').onclick=()=>begin('');
    document.addEventListener('startRouteBuild',()=>begin(w.origin?'route':''));
    $('finishRoute').onclick=finishRoute;
    $('undoStop').onclick=()=>{
        if(pending||!canUndo())return;
        if(bends[draft.length]?.length)bends[draft.length].pop();
        else {
            bends.length=draft.length;
            draft.pop();
        }
        notice=null;
        draw();
    };
    transport.onchange=()=>{
        if(mode==='route'){draft=[];bends=[]}
        notice=null;
        draw();
    };
    rails.onchange=()=>{bends=[];notice=null;draw()};
    $('depotBuy').onclick=()=>{
        $('finance').hidden=true;
        if($('depotPanel'))$('depotPanel').hidden=true;
        transport.value=$('depotType')?.value||'0';
        begin(w.origin?'depot':'');
        bar.hidden=false;
    };
    new MutationObserver(()=>{
        if(bar.hidden)clearPreview();
        syncControls();
    }).observe(bar,{attributes:true,attributeFilter:['hidden']});

    document.addEventListener('lineEdit',e=>{
        const {event,index,end,name,key,value}=e.detail, route=w.routes[index];
        if(!route || route.deleted || (pending&&event!=='service'))return;
        if(event==='focus'){
            const points=route.path||route.ids.map(i=>w.stops[i]);
            if(!points.length)return;
            const bounds=new maplibregl.LngLatBounds(points[0],points[0]);
            points.forEach(p=>bounds.extend(p));
            map.fitBounds(bounds,{padding:70,maxZoom:16});
            return;
        }
        if(event==='service'){
            if(key==='auto'){if(typeof value!=='boolean')return}
            else if(!['peak','regular'].includes(key)||(!(key==='peak'&&value===null)&&metroService.interval(value)!==value))return;
            route.service={...route.service,[key]:value};
            save();
            document.dispatchEvent(new Event('lineServiceChanged'));
            return;
        }
        if(event==='extend' || event==='edit'){
            begin('route');
            editing=index;
            if(event==='extend'){
                extension={fromStart:end==='start',length:route.ids.length};
                draft=[...route.ids];
                bends=(route.bends||[]).map(leg=>[...(leg||[])]);
                if(extension.fromStart)({ids:draft,bends}=reversed(draft,bends));
                const terminal=w.stops[draft.at(-1)];
                if(terminal)map.easeTo({center:terminal,duration:350});
            }
            transport.value=route.type;
            if(route.type===1)rails.value=route.railMode||'new';
            draw();
            return;
        }
        if(event==='removeOnMap' && (mode!=='remove'||bar.hidden||!$('mainMenu').hidden||!confirm(t(47)+' '+route.number+'?')))return;
        if(event==='rename') route.name=name;
        else if(event==='color' && /^#[0-9a-f]{6}$/i.test(name)) route.color=name;
        else if(event==='delete'||event==='removeOnMap') route.deleted=true;
        else return;
        routesDirty=true;
        save();draw();
        if(event==='delete'||event==='removeOnMap')document.dispatchEvent(new CustomEvent('lineRemoved',{detail:index}));
        if(event==='removeOnMap')setNotice(41,'success');
        document.dispatchEvent(new Event('routesChanged'));
    });

    $('lang').addEventListener('change',refresh);
    document.addEventListener('currencyChanged',syncControls);
    metroLineIdentity.assign(w.routes);
    save();
    refresh();
    if(map.isStyleLoaded())init();
    else map.once('load',init);
})();
