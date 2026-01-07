import { performance } from "node:perf_hooks";
import lodash from "lodash";

const { cloneDeep } = lodash;

const OBJECT_DEPTH = 3;
const OBJECT_BREADTH = 3;
const WARMUP_ROUNDS = 2;
const ROUNDS = 10;
const ITERATIONS = 10000;

const createObject = (depth, breadth) => {
  if (depth === 0) return 42;

  const obj = {};
  for (let i = 0; i < breadth; i++) {
    obj[`key_${i}`] = createObject(depth - 1, breadth);
  }

  return obj;
};

const average = (arr) => arr.reduce((sum, v) => sum + v, 0) / arr.length;

const runBenchmark = (name, task) => {
  const durations = [];

  for (let r = 0; r < WARMUP_ROUNDS; r++) {
    for (let i = 0; i < ITERATIONS; i++) task();
  }

  for (let r = 0; r < ROUNDS; r++) {
    const start = performance.now();

    for (let i = 0; i < ITERATIONS; i++) task();

    const duration = performance.now() - start;
    durations.push(duration);
  }

  const avg = average(durations);

  console.log(name);
  console.log(`- average: ${avg.toFixed(2)}ms`);
  console.log(`- rounds : [${durations.map((d) => d.toFixed(2)).join(", ")}]`);
  console.log("");
};

const testObject = createObject(OBJECT_DEPTH, OBJECT_BREADTH);

runBenchmark("JSON.parse(JSON.stringify(object))", () => {
  JSON.parse(JSON.stringify(testObject));
});

runBenchmark("lodash.cloneDeep", () => {
  cloneDeep(testObject);
});

runBenchmark("structuredClone(object)", () => {
  structuredClone(testObject);
});
