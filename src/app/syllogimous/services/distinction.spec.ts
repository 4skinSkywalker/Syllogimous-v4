import { GameService } from './game.service';
import { Settings } from '../models/settings.models';
import { extractSubjects } from '../utils/question.utils';

describe('Distinction tree generation', () => {
    it('produces connected trees with consistent relations, negations and conclusions', () => {
        const game = Object.create(GameService.prototype) as GameService;
        game.logger = { info: () => {} } as any;
        const settings = new Settings();
        game.playgroundSettings = settings;
        let sawBranch = false;
        let sawMeta = false;
        let sawNegation = false;
        for (const meta of [false, true]) {
            for (const negation of [false, true]) {
                settings.enabled.meta = meta;
                settings.enabled.negation = negation;
                for (let run = 0; run < 150; run++) {
                    const count = run % 2 ? 2 : 6;
                    const q = game.createDistinction(count);
                    const bucket = (s: string) => q.buckets.findIndex(b => b.some(item => item[0] === s));
                    const same = (a: string, b: string) => bucket(a) === bucket(b);
                    const edges: string[][] = [];
                    const vertices = new Set<string>();
                    for (const premise of q.premises) {
                        const subjects = extractSubjects(premise);
                        const [a, b, c, d] = subjects;
                        edges.push([a, b]);
                        vertices.add(a); vertices.add(b);
                        expect(bucket(a)).toBeGreaterThanOrEqual(0);
                        expect(bucket(b)).toBeGreaterThanOrEqual(0);
                        const negated = premise.includes('is-negated');
                        sawNegation ||= negated;
                        if (subjects.length === 4) {
                            sawMeta = true;
                            expect(bucket(c)).toBeGreaterThanOrEqual(0);
                            expect(bucket(d)).toBeGreaterThanOrEqual(0);
                            const saysSame = premise.includes('opposite') === negated;
                            expect(same(a, b) === same(c, d)).toBe(saysSame);
                        } else {
                            const saysSame = premise.includes('same as') !== negated;
                            expect(same(a, b)).toBe(saysSame);
                        }
                    }
                    expect(q.premises.length).toBe(count);
                    expect(vertices.size).toBe(count + 1);
                    const reached = new Set<string>([edges[0][0]]);
                    for (let i = 0; i < count; i++) {
                        for (const [a, b] of edges) {
                            if (reached.has(a)) reached.add(b);
                            if (reached.has(b)) reached.add(a);
                        }
                    }
                    expect(reached.size).toBe(count + 1);
                    sawBranch ||= [...vertices].some(v => edges.filter(e => e.includes(v)).length >= 3);
                    const [a, b] = extractSubjects(q.conclusion as string);
                    expect(edges.some(e => e.includes(a) && e.includes(b))).toBeFalse();
                    const saysSame = (q.conclusion as string).includes('same as') !== (q.conclusion as string).includes('is-negated');
                    expect(q.isValid).toBe(saysSame === same(a, b));
                }
            }
        }
        expect(sawBranch).toBeTrue();
        expect(sawMeta).toBeTrue();
        expect(sawNegation).toBeTrue();
    });
});
