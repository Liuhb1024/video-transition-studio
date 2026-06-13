import assert from "node:assert/strict";
import test from "node:test";
import { renderPromptTemplate } from "./render";

test("renderPromptTemplate replaces known variables and keeps unknown placeholders", () => {
  const rendered = renderPromptTemplate(
    "Move from {{first_frame_desc}} to {{last_frame_desc}} with {{transition_action}} and {{missing}}.",
    {
      first_frame_desc: "a quiet studio",
      last_frame_desc: "a neon street",
      transition_action: "particle dissolve"
    }
  );

  assert.equal(rendered, "Move from a quiet studio to a neon street with particle dissolve and {{missing}}.");
});
