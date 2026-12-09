(() => {
    const secondsPerGameMinute = 4;
    const acceleration = .85;
    const braking = 1.25;
    const dwell = 4;
    const tolerance = .0001;

    function build(points, stops, distance) {
        const p = points.filter((x,i) => !i || distance(x,points[i-1]) > .01);
        if (p.length < 2) return null;
        const d = [0];
        for (let i=1;i<p.length;i++) d.push(d[i-1] + distance(p[i-1],p[i]));
        const total = d.at(-1);
        const targets = new Set([0,total]);
        let previous = 0;
        const stopPositions = stops.map(stop => {
            if (!stop) return null;
            let best = Infinity, at = null;
            const c = Math.cos(stop[1] * Math.PI / 180);
            for (let i=1;i<p.length;i++) {
                if (d[i] < previous - tolerance) continue;
                const a=p[i-1], b=p[i];
                const dx=(b[0]-a[0])*c, dy=b[1]-a[1];
                const lower = Math.max(0,(previous-d[i-1])/(d[i]-d[i-1]));
                const u = Math.min(1,Math.max(lower,((stop[0]-a[0])*c*dx+(stop[1]-a[1])*dy)/(dx*dx+dy*dy)));
                const q = [a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])];
                const error = distance(q,stop);
                if (error + .01 < best) {
                    best = error;
                    at = d[i-1]+u*(d[i]-d[i-1]);
                }
            }
            if (best >= 100 || at === null) return null;
            if (at < 1) at = 0;
            if (total - at < 1) at = total;
            previous = at;
            targets.add(at);
            return at;
        });
        return {p,d,total,stopPositions,targets:[...targets].sort((a,b)=>a-b)};
    }

    function nextTarget(g, pos, dir) {
        if (dir > 0) return g.targets.find(x=>x>pos+tolerance);
        return g.targets.findLast(x=>x<pos-tolerance);
    }

    function step(s,g,dt,max,tryDeparture = () => true) {
        let elapsed = 0, distance = 0;
        while (dt-elapsed>1e-8) {
            const t = Math.min(dt-elapsed,.1);
            if (s.wait > 0) {
                const used = Math.min(t,s.wait);
                s.wait -= used;
                elapsed += used;
                continue;
            }
            if (s.terminal != null) {
                if(!tryDeparture(s.terminal,elapsed)) return distance;
                s.terminal = null;
            }
            const target = nextTarget(g,s.pos,s.dir);
            if (target === undefined) {
                s.dir *= -1;
                continue;
            }
            const remaining = Math.abs(target-s.pos);
            const desired = Math.min(max,Math.sqrt(2*braking*remaining));
            s.velocity = Math.max(0,s.velocity+Math.max(-braking*t,Math.min(acceleration*t,desired-s.velocity)));
            const move = s.velocity*t;
            if (move>=remaining || remaining<.02) {
                distance+=remaining;
                s.pos=target;
                s.velocity=0;
                const terminal = target===0 || target===g.total;
                if (terminal) {
                    s.terminal = target === 0 ? 0 : 1;
                    s.dir *= -1;
                }
                s.wait = dwell + (terminal ? s.terminalWait || 0 : 0);
                s.arrivals = (s.arrivals || 0)+1;
                s.onArrival?.(target);
            } else {
                distance+=move;
                s.pos += s.dir*move;
            }
            elapsed += t;
        }
        return distance;
    }

    function travelTime(distance, initialSpeed, max) {
        if (distance <= tolerance) return 0;
        const speed = Math.min(initialSpeed,max);
        const peak = Math.min(max,Math.sqrt((2*distance+speed*speed/acceleration)/(1/acceleration+1/braking)));
        const accelerating = Math.max(0,(peak*peak-speed*speed)/(2*acceleration));
        const brakingDistance = peak*peak/(2*braking);
        return Math.max(0,(peak-speed)/acceleration) + peak/braking + Math.max(0,distance-accelerating-brakingDistance)/max;
    }

    function cycleTime(g, max, terminalWait) {
        let travel=0;
        for(let i=1;i<g.targets.length;i++){
            travel+=travelTime(g.targets[i]-g.targets[i-1],0,max)+dwell;
        }
        return 2*(travel+terminalWait);
    }

    function eta(s,g,positions,max,terminalDelay) {
        if (!positions.length) return Infinity;
        let {pos,dir,velocity} = s;
        const matches = t => positions.some(x => Math.abs(x-t)<tolerance);
        if (matches(pos) && (s.wait > 0 || s.terminal != null)) return 0;
        let time = Math.max(0,s.wait);
        if (s.terminal != null) time += terminalDelay(s.terminal,time);
        // Any physical stop lies within the remaining leg and one return leg.
        for (let i=0;i<g.targets.length*2;i++) {
            const target = nextTarget(g,pos,dir);
            if (target === undefined) break;
            time += travelTime(Math.abs(target-pos),velocity,max);
            if (matches(target)) return time;
            time += dwell;
            if (target===0 || target===g.total) {
                time += s.terminalWait || 0;
                time += terminalDelay(target===0 ? 0 : 1,time);
                dir *= -1;
            }
            velocity = 0;
            pos = target;
        }
        return Infinity;
    }

    function sample(g,pos,dir) {
        let lo=1, hi=g.d.length-1;
        while (lo<hi) {
            const mid=(lo+hi)>>1;
            if (g.d[mid]<pos) lo=mid+1;
            else hi=mid;
        }
        const i=lo, a=g.p[i-1], b=g.p[i];
        const u=Math.max(0,Math.min(1,(pos-g.d[i-1])/(g.d[i]-g.d[i-1])));
        const point=[a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])];
        const angle=Math.atan2((b[0]-a[0])*Math.cos(a[1]*Math.PI/180)*dir,(b[1]-a[1])*dir)*180/Math.PI;
        return {point,angle};
    }

    window.metroMotion={build,step,eta,sample,cycleTime,secondsPerGameMinute};
})();
