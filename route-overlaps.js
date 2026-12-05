(() => {
    const cellSize = 128;
    const laneTolerance = 5;
    const crossingRadius = 32;
    const dot = ([x, y], [a, b]) => x * a + y * b;
    const cross = ([x, y], [a, b]) => x * b - y * a;
    const subtract = ([x, y], [a, b]) => [x - a, y - b];
    const validPoint = p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]);

    function split(routes, stops) {
        const paths = routes.flatMap((route, id) => {
            if (!route || route.deleted) return [];
            const points = (route.path || route.ids?.map(i => stops[i]) || []).filter(validPoint);
            return points.length < 2 ? [] : [{route, id, points, segments: [], crossings: [], length: 0}];
        });
        if (!paths.length) return [];
        const origin = paths[0].points[0];
        const lngScale = 111320 * Math.max(.05, Math.cos(origin[1] * Math.PI / 180));
        const project = ([lng, lat]) => [(lng - origin[0]) * lngScale, (lat - origin[1]) * 111320];
        const grid = new Map();

        function cellsFor(segment) {
            const cells = new Set();
            const steps = Math.ceil(segment.length / (cellSize / 2));
            for (let i = 0; i <= steps; i++) {
                const x = Math.floor((segment.a[0] + segment.vector[0] * i / steps) / cellSize);
                const y = Math.floor((segment.a[1] + segment.vector[1] * i / steps) / cellSize);
                for (let dx = -1; dx <= 1; dx++) {
                    for (let dy = -1; dy <= 1; dy++) cells.add((x + dx) + ',' + (y + dy));
                }
            }
            return cells;
        }

        function markShared(a, b) {
            const delta = subtract(b.a, a.a);
            const otherEnd = dot(delta, a.unit) + dot(b.vector, a.unit);
            let start = Math.max(0, Math.min(dot(delta, a.unit), otherEnd));
            let end = Math.min(a.length, Math.max(dot(delta, a.unit), otherEnd));
            // Clip the projected overlap to the strip around the other line.
            const separation = cross(delta, b.unit);
            const slope = cross(a.unit, b.unit);
            if (Math.abs(slope) < 1e-8) {
                if (Math.abs(separation) > laneTolerance) return;
            } else {
                const t1 = (separation - laneTolerance) / slope;
                const t2 = (separation + laneTolerance) / slope;
                start = Math.max(start, Math.min(t1, t2));
                end = Math.min(end, Math.max(t1, t2));
            }
            if (end - start < Math.min(3, a.length * .8, b.length * .8)) return;
            const direction = dot(a.unit, b.unit) < 0 ? -1 : 1;
            a.shared.push({start, end, id: b.path.id, direction});
        }

        function compare(a, b) {
            const angle = Math.abs(cross(a.unit, b.unit));
            if (angle < .174) {
                markShared(a, b);
                markShared(b, a);
                return;
            }
            const delta = subtract(b.a, a.a);
            const determinant = cross(a.unit, b.unit);
            const t = cross(delta, b.unit) / determinant;
            const u = cross(delta, a.unit) / determinant;
            const epsilon = .01;
            if (t < -epsilon || t > a.length + epsilon || u < -epsilon || u > b.length + epsilon) return;
            const at = a.start + t;
            const bt = b.start + u;
            if (at < epsilon || at > a.path.length - epsilon || bt < epsilon || bt > b.path.length - epsilon) return;
            const aRadius = Math.min(crossingRadius,a.path.length/4);
            const bRadius = Math.min(crossingRadius,b.path.length/4);
            a.path.crossings.push({start: at - aRadius, end: at + aRadius});
            b.path.crossings.push({start: bt - bRadius, end: bt + bRadius});
        }

        for (const path of paths) {
            const projected = path.points.map(project);
            for (let i = 1; i < projected.length; i++) {
                const a = projected[i - 1];
                const vector = subtract(projected[i], a);
                const length = Math.hypot(...vector);
                if (length < .001) continue;
                path.segments.push({
                    path, a, vector, length, unit: vector.map(n => n / length), start: path.length,
                    from: path.points[i - 1], to: path.points[i], shared: []
                });
                path.length += length;
            }
            for (const segment of path.segments) {
                const candidates = new Set();
                for (const cell of cellsFor(segment)) {
                    const bucket = grid.get(cell);
                    if (bucket) {
                        for (const other of bucket) if (other.path !== path) candidates.add(other);
                        bucket.push(segment);
                    } else {
                        grid.set(cell, [segment]);
                    }
                }
                for (const other of candidates) compare(segment, other);
            }
        }

        return paths.flatMap(path => {
            const crossings = [];
            for (const range of path.crossings.sort((a, b) => a.start - b.start)) {
                const previous = crossings.at(-1);
                if (previous && previous.end >= range.start) previous.end = Math.max(previous.end, range.end);
                else crossings.push(range);
            }
            const result = [];
            let crossingIndex = 0;
            let run;
            for (const segment of path.segments) {
                const {start, length, from, to, shared} = segment;
                const ranges = [];
                while (crossings[crossingIndex]?.end <= start) crossingIndex++;
                for (let i = crossingIndex; crossings[i]?.start < start + length; i++) {
                    ranges.push({start: Math.max(0, crossings[i].start - start), end: Math.min(length, crossings[i].end - start)});
                }
                const cuts = [0, length, ...[...shared, ...ranges].flatMap(r => [r.start, r.end])].sort((a, b) => a - b);
                const pointAt = t => t === 0 ? from : t === length ? to : from.map((n, i) => n + (to[i] - n) * t / length);
                for (let i = 1; i < cuts.length; i++) {
                    if (cuts[i] - cuts[i - 1] < .001) continue;
                    const middle = (cuts[i - 1] + cuts[i]) / 2;
                    const neighbors = new Map([[path.id, 1]]);
                    for (const r of shared) if (r.start <= middle && r.end >= middle) neighbors.set(r.id, r.direction);
                    const order = [...neighbors.keys()].sort((a, b) => a - b);
                    const style = order.length > 1 ? 'shared' : ranges.some(r => r.start <= middle && r.end >= middle) ? 'crossing' : 'normal';
                    const offset = (order.indexOf(path.id) - (order.length - 1) / 2) * Math.min(4, 12 / order.length) * neighbors.get(order[0]);
                    const routeIds = order.join(',');
                    if (!run || run.style !== style || run.offset !== offset || run.routeIds !== routeIds) {
                        run = {route: path.route, points: [pointAt(cuts[i - 1])], style, offset, routeIds};
                        result.push(run);
                    }
                    run.points.push(pointAt(cuts[i]));
                }
            }
            return result;
        });
    }

    window.metroRouteOverlaps = {split};
})();
