const { test } = require('node:test');
const assert = require('node:assert/strict');
const createLoader = require('../test-support/load-ts.cjs');
const MODULE = 'frontend/src/lib/mock/sectional-recommendation-events.ts';
const intent = { kind: 'sectional', exam: 'CDS', paper: 0, subject: 'History', topic: 'Modern History', count: 25 };
const resultId = 'synthetic-private-result';
const wrongIntent = { ...intent, topic: 'Ancient History' };
const fake = () => {
  const window = { dataLayer: [] };
  const values = new Map();
  let now = 100000000;
  const sessionStorage = { getItem: k => values.get(k) ?? null, setItem: (k, v) => values.set(k, v), removeItem: k => values.delete(k) };
  const load = () => createLoader({}, { window, sessionStorage, Date: { now: () => now } })(MODULE);
  const events = () => JSON.parse(JSON.stringify(window.dataLayer.map(x => Array.from(x))));
  return { load, events, advance: ms => { now += ms; } };
};
const evt = stage => ['event', 'sectional_recommendation_' + stage, { exam: 'CDS', paper_index: 0, question_count: 25, origin: 'drill_result' }];
test('separates eligible, actual impression, click, preview, and confirmed paid start; no private IDs or exact topic in payload', () => {
  const { load, events } = fake();
  let e = load();
  e.recordSectionalRecommendationEligible(intent, resultId);
  e.recordSectionalRecommendationShown(intent, resultId);
  e.recordSectionalRecommendationShown(intent, resultId);
  e.recordSectionalRecommendationClick(intent, resultId);
  e = load(); // page navigation/hydration, including a same-tab sign-in round trip
  e.recordSectionalRecommendationPreview(intent);
  e.recordSectionalRecommendationPreview(intent);
  e.recordSectionalRecommendationStarted(intent, 0);
  e.recordSectionalRecommendationStarted(intent, 10);
  e.recordSectionalRecommendationStarted(intent, 10);
  assert.deepEqual(events(), ['eligible','shown','clicked','preview','started'].map(evt));
  assert.doesNotMatch(JSON.stringify(events()), /synthetic-private-result|Modern History/);
});
test('does not credit direct URL visits, wrong selections, old clicks, unmatched preview or cleared selection', () => {
  const { load, events, advance } = fake();
  const e = load();
  e.recordSectionalRecommendationPreview(intent);
  e.recordSectionalRecommendationStarted(intent, 10);
  assert.deepEqual(events(), []);
  e.recordSectionalRecommendationClick(intent, resultId);
  e.recordSectionalRecommendationPreview(wrongIntent);
  e.recordSectionalRecommendationStarted(intent, 10); // no matching preview
  advance(31 * 60 * 1000);
  e.recordSectionalRecommendationPreview(intent);
  e.recordSectionalRecommendationStarted(intent, 10);
  e.recordSectionalRecommendationClick(intent, resultId + '-new');
  e.recordSectionalRecommendationPreview(intent);
  e.clearSectionalRecommendation();
  e.recordSectionalRecommendationStarted(intent, 10);
  assert.deepEqual(events(), ['shown','clicked','shown','clicked','preview'].map(evt));
});
test('invalid intent and storage failures cannot block navigation or spend', () => {
  const { load, events } = fake();
  const e = load();
  e.recordSectionalRecommendationClick({ ...intent, count: 50 }, resultId);
  e.recordSectionalRecommendationShown({ ...intent, topic: 'invalid' }, resultId);
  assert.deepEqual(events(), []);
  const broken = createLoader({ '@/lib/learning-events': { trackLearningEvent: () => { throw Error('blocked'); } } }, { sessionStorage: {
    getItem: () => { throw Error('blocked'); }, setItem: () => { throw Error('blocked'); }, removeItem: () => { throw Error('blocked'); },
  } })(MODULE);
  assert.doesNotThrow(() => broken.recordSectionalRecommendationClick(intent, resultId));
  assert.doesNotThrow(() => broken.recordSectionalRecommendationPreview(intent));
  assert.doesNotThrow(() => broken.recordSectionalRecommendationStarted(intent, 10));
});
