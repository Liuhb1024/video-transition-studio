import assert from "node:assert/strict";
import test from "node:test";
import { buildSeedancePayload, validateSeedancePayload } from "./seedance-adapter";

test("buildSeedancePayload uses both frames by default", () => {
  const payload = buildSeedancePayload(
    "doubao-seedance-2-0-fast-260128",
    {
      userId: "test-user",
      projectId: "project",
      promptText: "transition prompt",
      modelId: "doubao-seedance-2-0-fast-260128",
      params: { duration: 4, resolution: "1080p" }
    },
    "data:image/png;base64,first",
    "data:image/png;base64,last"
  );

  assert.equal(validateSeedancePayload(payload), true);
  assert.equal(payload.resolution, "720p");
  assert.equal(payload.input.length, 3);
});

test("buildSeedancePayload supports first-frame-only mode", () => {
  const payload = buildSeedancePayload(
    "doubao-seedance-2-0-fast-260128",
    {
      userId: "test-user",
      projectId: "project",
      promptText: "first only",
      modelId: "doubao-seedance-2-0-fast-260128",
      params: { video_mode: "first" }
    },
    "data:image/png;base64,first",
    "data:image/png;base64,last"
  );

  assert.equal(payload.input.length, 2);
  assert.equal(payload.input[1]?.type === "image_url" && payload.input[1].role, "first_frame");
});

test("buildSeedancePayload clamps duration to 4-15 seconds", () => {
  const payload = buildSeedancePayload(
    "doubao-seedance-2-0-fast-260128",
    {
      userId: "test-user",
      projectId: "project",
      promptText: "short clip",
      modelId: "doubao-seedance-2-0-fast-260128",
      params: { duration: 1 }
    },
    "data:image/png;base64,first",
    null
  );

  assert.equal(payload.duration, 4);
});

test("buildSeedancePayload uses adaptive ratio for frame input", () => {
  const payload = buildSeedancePayload(
    "doubao-seedance-2-0-fast-260128",
    {
      userId: "test-user",
      projectId: "project",
      promptText: "transition prompt",
      modelId: "doubao-seedance-2-0-fast-260128",
      params: { duration: 4, resolution: "1080p", ratio: "9:21" }
    },
    "data:image/png;base64,first",
    "data:image/png;base64,last"
  );

  assert.equal(payload.ratio, "9:16");
});

test("buildSeedancePayload defaults generate_audio to false", () => {
  const payload = buildSeedancePayload(
    "doubao-seedance-2-0-fast-260128",
    {
      userId: "test-user",
      projectId: "project",
      promptText: "transition prompt",
      modelId: "doubao-seedance-2-0-fast-260128",
      params: {}
    },
    "data:image/png;base64,first",
    "data:image/png;base64,last"
  );

  assert.equal(payload.generate_audio, false);
});

test("buildSeedancePayload only enables audio when explicitly true", () => {
  const payload = buildSeedancePayload(
    "doubao-seedance-2-0-fast-260128",
    {
      userId: "test-user",
      projectId: "project",
      promptText: "transition prompt",
      modelId: "doubao-seedance-2-0-fast-260128",
      params: { generate_audio: "false" }
    },
    "data:image/png;base64,first",
    "data:image/png;base64,last"
  );

  assert.equal(payload.generate_audio, false);
});

test("buildSeedancePayload supports last-frame-only mode", () => {
  const payload = buildSeedancePayload(
    "doubao-seedance-2-0-fast-260128",
    {
      userId: "test-user",
      projectId: "project",
      promptText: "last only",
      modelId: "doubao-seedance-2-0-fast-260128",
      params: { video_mode: "last" }
    },
    "data:image/png;base64,first",
    "data:image/png;base64,last"
  );

  assert.equal(payload.input.length, 2);
  assert.equal(payload.input[1]?.type === "image_url" && payload.input[1].role, "last_frame");
});
