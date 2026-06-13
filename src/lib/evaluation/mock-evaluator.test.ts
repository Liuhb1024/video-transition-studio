import assert from "node:assert/strict";
import test from "node:test";
import { createMockEvaluation } from "./mock-evaluator";

test("createMockEvaluation returns five dimensions and weighted total score", () => {
  const score = createMockEvaluation("task-1");

  assert.deepEqual(Object.keys(score.dimensions).sort(), [
    "aesthetic_appeal",
    "prompt_adherence",
    "temporal_coherence",
    "transition_quality",
    "visual_fidelity"
  ]);
  assert.equal(score.totalScore >= 1 && score.totalScore <= 10, true);
});
