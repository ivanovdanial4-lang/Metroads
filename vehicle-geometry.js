import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

// Catalog order is also the vehicle ID in existing saves.
const profiles = [
    {shape:'coach', trim:'#e9e1d3', band:'belt', doors:[.13,.53,.9], axles:[.19,.79]},                       // Karosa B732
    {shape:'tatra', trim:'#fff0cc', band:'upper', doors:[.12,.51,.89], lamp:'round', rail:'diamond'},          // Tatra T3
    {shape:'square', trim:'#e9e5d6', band:'lower', doors:[.13,.52,.9], rail:'poles'},                        // Škoda 14Tr
    {shape:'soviet', trim:'#dbe3e6', band:'chevron', doors:[.23,.43,.63,.83], rail:'metro'},                  // 81-71
    {shape:'ikarus', trim:'#e9e3d2', band:'belt', doors:[.1,.48,.9], lamp:'round', axles:[.2,.78]},          // Ikarus 260
    {shape:'ikarus', trim:'#ece6d8', band:'belt', sections:[.63,.37], doors:[.1,.49,.89], tailDoors:[.32,.82], lamp:'round'}, // Ikarus 280
    {shape:'round', trim:'#f2deb4', band:'upper', doors:[.09,.86], lamp:'round', axles:[.22,.72]},          // LiAZ-677
    {shape:'coach', trim:'#edeae4', band:'lower', sections:[.62,.38], doors:[.11,.55,.9], tailDoors:[.72]},  // Karosa B941
    {shape:'vintage', trim:'#f1e0bb', band:'upper', doors:[.14,.86], lamp:'round', axles:[.25,.78]},         // Škoda 706 RTO
    {shape:'citaro', trim:'#dce3e6', band:'dark', doors:[.12,.55,.84], roof:'ac', lamp:'vertical'},         // Mercedes-Benz Citaro
    {shape:'man', trim:'#333c43', band:'dark', sections:[.57,.43], doors:[.13,.61], tailDoors:[.45,.82], roof:'ac', lamp:'vertical'}, // MAN Lion’s City 18
    {shape:'solaris', trim:'#dce2e5', band:'dark', doors:[.13,.55,.85], roof:'ac', lamp:'vertical'},         // Solaris Urbino 12
    {shape:'solaris', trim:'#dce2e5', band:'dark', sections:[.57,.43], doors:[.13,.59], tailDoors:[.32,.82], roof:'battery', lamp:'vertical'}, // Solaris Urbino 18 electric
    {shape:'tatra', trim:'#f0dfb8', band:'upper', doors:[.12,.52,.89], lamp:'round', rail:'diamond', brow:true}, // Tatra T2
    {shape:'tatra', width:2.2, trim:'#f4ead0', band:'upper', doors:[.11,.54,.88], lamp:'round', rail:'diamond'}, // Tatra T4
    {shape:'square', trim:'#ebded1', band:'upper', doors:[.12,.5,.89], rail:'single', brow:true},            // Tatra T6A5
    {shape:'square', trim:'#eee5d9', band:'upper', sections:[.32,.36,.32], doors:[.15,.84], tailDoors:[.26,.71], rail:'diamond', dual:true}, // Tatra KT8D5
    {shape:'ktm', trim:'#f0e2c6', band:'upper', doors:[.09,.52,.9], rail:'diamond', lamp:'round'},           // KTM-5
    {shape:'forcity', trim:'#e8e9e8', band:'dark', sections:[.33,.34,.33], doors:[.25,.69], tailDoors:[.27,.73], rail:'single', lamp:'vertical'}, // Škoda 15T
    {shape:'skoda', trim:'#e9e9e6', band:'dark', sections:[.21,.19,.2,.19,.21], doors:[.54], tailDoors:[.49], rail:'single', lamp:'vertical'}, // Škoda 52T
    {shape:'citadis', trim:'#e8eaec', band:'dark', sections:[.16,.13,.16,.2,.16,.13,.16], doors:[.67], tailDoors:[.5], rail:'single', dual:true, lamp:'vertical'}, // Alstom Citadis 402
    {shape:'avenio', trim:'#e6ebef', band:'dark', sections:[.25,.25,.25,.25], doors:[.6], tailDoors:[.26,.72], rail:'single', dual:true, lamp:'vertical'}, // Siemens Avenio
    {shape:'round', trim:'#eee1c5', band:'upper', doors:[.1,.5,.88], rail:'poles', lamp:'round'},             // Škoda 9Tr
    {shape:'square', trim:'#e9e5d6', band:'lower', sections:[.61,.39], doors:[.12,.57,.88], tailDoors:[.3,.81], rail:'poles'}, // Škoda 15Tr
    {shape:'ktm', trim:'#ece0c6', band:'upper', doors:[.11,.5,.89], rail:'poles', lamp:'round'},              // ZiU-9
    {shape:'citelis', trim:'#e1e6e9', band:'dark', doors:[.12,.52,.86], rail:'poles', lamp:'vertical'},       // Škoda 24Tr
    {shape:'solaris', trim:'#e1e8ec', band:'dark', sections:[.57,.43], doors:[.14,.62], tailDoors:[.31,.84], rail:'poles', lamp:'vertical'}, // Škoda 27Tr
    {shape:'solaris', trim:'#c4dbb4', band:'dark', sections:[.57,.43], doors:[.14,.59], tailDoors:[.32,.82], rail:'poles', roof:'battery', lamp:'vertical'}, // Solaris Trollino 18
    {shape:'skoda', trim:'#e3e7e8', band:'dark', sections:[.39,.31,.3], doors:[.13,.66], tailDoors:[.27,.76], rail:'poles', roof:'battery', lamp:'vertical'}, // Škoda 38Tr
    {shape:'soviet', trim:'#e6e4d7', band:'belt', doors:[.21,.42,.63,.84], rail:'metro', lamp:'round', brow:true}, // Ečs
    {shape:'flatmetro', trim:'#e1e4e6', band:'chevron', doors:[.22,.43,.64,.85], rail:'metro', lamp:'vertical'}, // 81-71M
    {shape:'m1', trim:'#e4e7e6', band:'dark', cars:5, doors:[.24,.44,.65,.85], rail:'metro', dual:true, lamp:'vertical'}, // Siemens M1
    {shape:'metropolis', trim:'#d8e5eb', band:'dark', cars:5, doors:[.23,.44,.64,.84], rail:'metro', dual:true, lamp:'vertical'}, // Alstom Metropolis
    {shape:'inspiro', trim:'#d7dce0', band:'dark', cars:5, doors:[.24,.44,.65,.84], rail:'metro', dual:true, lamp:'vertical'}, // Siemens Inspiro
    {shape:'moskva', trim:'#e3e9ee', band:'belt', cars:5, doors:[.22,.43,.66,.85], rail:'metro', dual:true, lamp:'vertical'}, // 81-765 Moskva
    {shape:'stadler', trim:'#e6ebe7', band:'dark', cars:5, doors:[.29,.57,.8], rail:'metro', dual:true, lamp:'vertical'} // Stadler METRO
];

// Cross-section, cab rake, windscreen and roof height are independent of the paint scheme.
const shapes = {
    coach:     {corner:.11, taper:.09, rake:.16, screen:.7, roof:.09},
    tatra:     {corner:.28, taper:.33, rake:.25, screen:.71, roof:.18},
    square:    {corner:.09, taper:.04, rake:.07, screen:.66, roof:.07},
    soviet:    {corner:.14, taper:.05, rake:.04, screen:.66, roof:.15},
    ikarus:    {corner:.08, taper:.03, rake:.045, screen:.65, roof:.07},
    round:     {corner:.25, taper:.21, rake:.24, screen:.64, roof:.17},
    vintage:   {corner:.31, taper:.26, rake:.2, screen:.58, roof:.22},
    citaro:    {corner:.11, taper:.14, rake:.3, screen:.94, roof:.08},
    man:       {corner:.12, taper:.08, rake:.23, screen:.88, roof:.06},
    solaris:   {corner:.12, taper:.12, rake:.43, screen:.9, roof:.07},
    ktm:       {corner:.12, taper:.08, rake:.12, screen:.64, roof:.09},
    forcity:   {corner:.18, taper:.25, rake:.43, screen:1, roof:.11},
    skoda:     {corner:.13, taper:.15, rake:.32, screen:.9, roof:.08},
    citadis:   {corner:.27, taper:.37, rake:.85, screen:1, roof:.16},
    avenio:    {corner:.16, taper:.22, rake:.35, screen:.96, roof:.1},
    citelis:   {corner:.15, taper:.16, rake:.28, screen:.87, roof:.11},
    flatmetro: {corner:.08, taper:.035, rake:.065, screen:.78, roof:.09},
    m1:        {corner:.15, taper:.16, rake:.48, screen:.9, roof:.13},
    metropolis:{corner:.22, taper:.25, rake:.58, screen:1, roof:.14},
    inspiro:   {corner:.16, taper:.19, rake:.46, screen:.96, roof:.16},
    moskva:    {corner:.12, taper:.15, rake:.27, screen:.83, roof:.13},
    stadler:   {corner:.17, taper:.17, rake:.3, screen:.95, roof:.15}
};

const material = new THREE.MeshStandardMaterial({vertexColors:true, roughness:.74});
const glass = '#223644', reflection = '#4d6779', metal = '#79848b', rubber = '#23272b', white = '#fff6db';
const paletteColor = (color, fallback) => /^#[0-9a-f]{6}$/i.test(color || '') ? color : fallback;

export function createVehicle(index, paint, {detail = true} = {}) {
    const spec = window.metroCatalog[index];
    const p = profiles[index];
    const silhouette = shapes[p.shape];
    const color = paletteColor(paint, spec.color);
    const rail = spec.kind === 1 || spec.kind === 3;
    const metro = spec.kind === 3;
    const length = spec.length;
    const width = p.width || (metro ? 2.8 : spec.kind === 1 ? 2.5 : 2.54);
    const half = width / 2;
    const floor = rail ? .55 : .47;
    const height = metro ? 3.65 : spec.kind === 1 ? 3.15 : p.shape === 'vintage' ? 3.05 : 3.17;
    const top = height - silhouette.roof;
    const glassY = metro ? 1.92 : spec.classic ? 1.68 : 1.46;
    const glassTop = top - .24;
    const positions = [], normals = [], colors = [];
    const vertexColor = new THREE.Color();

    function add(geometry, tint) {
        const baked = geometry.index ? geometry.toNonIndexed() : geometry;
        const vertices = baked.attributes.position.array;
        const directions = baked.attributes.normal.array;
        vertexColor.set(tint);
        for (let i = 0; i < vertices.length; i += 3) {
            positions.push(vertices[i], vertices[i + 1], vertices[i + 2]);
            normals.push(directions[i], directions[i + 1], directions[i + 2]);
            colors.push(vertexColor.r, vertexColor.g, vertexColor.b);
        }
        if (baked !== geometry) baked.dispose();
        geometry.dispose();
    }
    function box(x, y, z, l, h, w, tint) {
        add(new THREE.BoxGeometry(l, h, w).translate(x, y, z), tint);
    }
    function face(points, tint) {
        // Faces are specified in perimeter order. Preserve normals on the mirrored side.
        const triangles = points.length === 4 ? [0,1,2,0,2,3] : [0,1,2];
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(triangles.flatMap(i => points[i]), 3));
        geometry.computeVertexNormals();
        add(geometry, tint);
    }
    function rod(a, b, radius, tint) {
        const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
        const dir = end.clone().sub(start);
        const geometry = new THREE.CylinderGeometry(radius, radius, dir.length(), 5);
        geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()));
        add(geometry.translate(...start.lerp(end, .5)), tint);
    }

    const sectionSizes = p.sections || (p.cars ? Array(p.cars).fill(1 / p.cars) : [1]);
    let front = length / 2;
    sectionSizes.forEach((share, section) => {
        const full = length * share, rear = front - full;
        const first = section === 0;
        const last = section === sectionSizes.length - 1;
        const joint = metro ? .48 : .44;
        const start = front - (first ? 0 : joint / 2);
        const end = rear + (last ? 0 : joint / 2);
        const center = (start + end) / 2, l = start - end;
        const dualCab = last && (p.dual || metro);
        const frontCorner = first ? silhouette.corner : .05;
        const rearCorner = dualCab ? silhouette.corner : .11;
        const corner = silhouette.corner;
        const rings = [
            [floor, half - .12], [floor + .22, half], [glassY, half],
            [glassTop, half], [top, half - corner * .46], [height, half - corner - .04]
        ];
        for (let i = 1; i < rings.length; i++) {
            const [y0, w0] = rings[i - 1], [y1, w1] = rings[i];
            const roof = i >= 4;
            const tint = roof || (p.band === 'upper' && i >= 3) ? p.trim : color;
            for (const side of [-1, 1]) {
                const edge = (y, w, low) => {
                    const slope = Math.max(0, (y - glassY) / (top - glassY));
                    const a = start - frontCorner - (first ? slope * silhouette.rake : 0);
                    const b = end + rearCorner + (dualCab ? slope * silhouette.rake : 0);
                    return [low ? b : a, y, side * w];
                };
                const sideFace = [edge(y0,w0,false),edge(y1,w1,false),edge(y1,w1,true),edge(y0,w0,true)];
                face(side < 0 ? sideFace.reverse() : sideFace, tint);
                for (const direction of [-1,1]) {
                    const x = direction === 1 ? start : end;
                    const cab = direction === 1 ? first : dualCab;
                    const c = direction === 1 ? frontCorner : rearCorner;
                    const inset = cab ? silhouette.taper : .07;
                    const nose = (y,w) => [x - direction * (cab ? Math.max(0,(y-glassY)/(top-glassY))*silhouette.rake : 0),y,side*(w-inset)];
                    const bevel = [edge(y0,w0,direction<0),edge(y1,w1,direction<0),nose(y1,w1),nose(y0,w0)];
                    const wrap = cab && i===3 && ['tatra','round','vintage','citadis'].includes(p.shape);
                    if (wrap) {
                        const pane = bevel.map(([x,y,z],i) =>
                            [x+direction*.012,y+(i===0||i===3?.055:-.055),z+side*.01]);
                        face(side===direction?pane.reverse():pane,glass);
                    }
                    face(side === direction ? bevel.reverse() : bevel, tint);
                }
            }
        }
        const roofAt = (x, z) => [x,height,z];
        const roofW = rings.at(-1)[1];
        const frontRoof = start - frontCorner - (first ? (height-glassY)/(top-glassY)*silhouette.rake : 0);
        const rearRoof = end + rearCorner + (dualCab ? (height-glassY)/(top-glassY)*silhouette.rake : 0);
        face([roofAt(frontRoof,-roofW),roofAt(rearRoof,-roofW),roofAt(rearRoof,roofW),roofAt(frontRoof,roofW)],p.trim);
        box(center, floor+.03, 0, l-.1, .2, width-.4, rubber);

        for (const direction of [-1,1]) {
            const cab = direction > 0 ? first : dualCab;
            const x = direction > 0 ? start : end;
            const rake = cab ? silhouette.rake : 0;
            const taper = cab ? silhouette.taper : .07;
            const nose = (y,z,margin=0) => [x+direction*(margin-Math.max(0,(y-glassY)/(top-glassY))*rake),y,z];
            const frontFace = (bottom, upper, w0, w1, tint, margin=0, z=0) => {
                const points = [nose(bottom,z-w0,margin),nose(upper,z-w1,margin),nose(upper,z+w1,margin),nose(bottom,z+w0,margin)];
                face(direction > 0 ? points : points.reverse(), tint);
            };
            for (let i=1;i<rings.length;i++) {
                const [y0,w0]=rings[i-1], [y1,w1]=rings[i];
                frontFace(y0,y1,w0-taper,w1-taper,i>=4||p.band==='upper'&&i>=3?p.trim:color);
            }
            if (!cab && !(direction<0 && last)) continue;
            const windW = (half-taper) * silhouette.screen;
            frontFace(glassY+.025,glassTop+.025,windW,windW*.94,glass,.011);
            if (spec.classic || p.shape === 'soviet') frontFace(glassY+.025,glassTop+.025,.031,.029,p.trim,.021);
            if (detail) frontFace(glassTop-.036,glassTop+.023,windW*.87,windW*.86,reflection,.022);
            if (p.brow || !spec.classic) frontFace(glassTop+.055,glassTop+.24,.32,.29,rubber,.016);
            if (detail && (p.brow || !spec.classic)) frontFace(glassTop+.125,glassTop+.15,.19,.19,'#efad56',.025);
            const lampY = p.lamp==='vertical' ? glassY-.16 : floor+.48;
            for (const side of [-1,1]) {
                const z = side * (half-taper-.17);
                if (p.lamp === 'round') rod(nose(lampY,z,.008),nose(lampY,z,.058),.11,direction>0?white:'#be3c39');
                else frontFace(lampY-.085,lampY+(p.lamp==='vertical'?.16:.085),.13,.095,direction>0?white:'#d43f45',.026,z);
            }
            if (p.band === 'chevron') {
                for (const side of [-1,1]) {
                    const z = side*(half-taper-.09);
                    const tri = [nose(floor+.39,0,.026),nose(floor+.58,z,.026),nose(floor+.78,z,.026)];
                    face(side*direction<0 ? tri : tri.reverse(),p.trim);
                }
            }
            if (detail) frontFace(floor+.08,floor+.19,half-taper-.06,half-taper-.06,rubber,.025);
        }

        const doors = first || metro ? p.doors : p.tailDoors || p.doors;
        const doorWidth = Math.min(metro ? 1.38 : spec.kind === 1 ? 1.15 : .92, l * .17);
        for (const side of [-1,1]) {
            const sideDoors = side > 0 || metro || p.dual ? doors : [];
            const borders = [.07,...sideDoors,.94];
            const surface = (near, far, bottom, upper, tint, depth) => {
                const z = side*(half+depth);
                const points = [[near,bottom,z],[far,bottom,z],[far,upper,z],[near,upper,z]];
                face(side < 0 ? points : points.reverse(),tint);
            };
            if (p.band === 'belt') surface(start-.14,end+.14,glassY-.23,glassY-.08,p.trim,.011);
            if (p.band === 'lower') surface(start-.14,end+.14,floor+.19,floor+.51,p.trim,.011);
            if (p.band === 'dark') surface(start-.3,end+.3,glassY-.08,glassTop+.02,rubber,.01);
            for (let i = 1; i < borders.length; i++) {
                const a = start - l*borders[i-1] - (i===1 ? 0 : doorWidth*.54);
                const b = start - l*borders[i] + (i===borders.length-1 ? 0 : doorWidth*.54);
                const count = Math.max(0,Math.ceil((a-b)/1.62));
                for (let j = 0; j < count; j++) {
                    const span = (a-b)/count;
                    if (span < .19) continue;
                    const near = a-j*span-.038, far = a-(j+1)*span+.038;
                    surface(near,far,glassY+.03,glassTop-.025,glass,.019);
                    if (detail) surface(near-.025,far+.025,glassTop-.14,glassTop-.08,reflection,.025);
                }
            }
            for (const d of sideDoors) {
                const x = start-l*d, a=x+doorWidth/2, b=x-doorWidth/2;
                surface(a,b,floor+.16,glassTop+.035,rubber,.022);
                surface(a-.03,b+.03,floor+.19,glassY,color,.027);
                surface(a-.065,b+.065,glassY+.07,glassTop-.045,glass,.029);
                if (detail) surface(x+.022,x-.022,floor+.17,glassTop+.02,rubber,.035);
            }
        }

        const axles = rail ? (p.sections && section>0 && !last ? [.5] : [.21,.79]) :
            (p.axles || (p.sections ? first ? [.19,.76] : [.61] : [.21,.72]));
        for (const ratio of axles) for (const side of [-1,1]) {
            const x = start-l*ratio, y = rail ? .33 : .45;
            const z = half - (rail ? .39 : .09);
            const radius = rail ? .33 : .46;
            const wheel = new THREE.CylinderGeometry(radius,radius,.21,detail?14:9);
            add(wheel.rotateX(Math.PI/2).translate(x,y,side*(z-.105)),rubber);
            if (detail) {
                const hub = new THREE.CylinderGeometry(radius*.48,radius*.48,.045,12);
                add(hub.rotateX(Math.PI/2).translate(x,y,side*(z+.028)),metal);
            }
        }

        if (detail && (p.roof || metro || spec.kind===1)) {
            const size = Math.min(l*.38,p.roof==='battery'?3.5:2.3);
            box(center,height+.095,0,size,.19,width*.58,p.trim);
            if (p.roof==='battery'||metro) box(center+size*.7,height+.05,0,size*.35,.1,width*.66,metal);
        }
        if (p.rail === 'poles' && last) {
            for (const z of [-.32,.32]) {
                const foot = [center+.55,height+.14,z];
                box(foot[0],height+.07,z,.64,.14,.24,metal);
                rod(foot,[center-Math.min(4.5,l*.66),height+1.57,z*1.72],.041,metal);
            }
        }
        if ((p.rail==='diamond'||p.rail==='single') && (section===Math.floor(sectionSizes.length/2) || p.dual && last)) {
            const y = height+.13;
            box(center,y-.06,0,1.3,.16,.88,metal);
            for (const z of [-.28,.28]) {
                const base = [center-.7,y,z];
                const top = [center+.05,y+1.15,z];
                if (p.rail==='diamond') {
                    const right = [center+.95,y+.6,z], left = [center-1.08,y+.6,z];
                    rod(base,left,.044,metal); rod(left,top,.044,metal);
                    rod(top,right,.044,metal); rod(right,base,.044,metal);
                } else {
                    const elbow = [center+.72,y+.58,z];
                    rod(base,elbow,.064,metal); rod(elbow,top,.044,metal);
                }
            }
            box(center+.05,y+1.17,0,.17,.055,1.25,metal);
        }
        if (!last) {
            box(rear,(height+floor)/2,0,joint+.1,height-floor-.09,width*.85,rubber);
            if (detail) for (const d of [-.13,0,.13]) box(rear+d,(height+floor)/2,0,.04,height-floor-.06,width*.89,metal);
        }
        front = rear;
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals,3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
    geometry.computeBoundingSphere();
    return new THREE.Mesh(geometry,material);
}
