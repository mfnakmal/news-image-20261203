# Iter 4 initial plan — superseded by completed Iter 4b

Final Iter 4b: 25 stories (3 leads + 10 cards + 9 briefs + 3 exclusive numbers), 13 coverage areas, 11 date checks. Implementation and local verification completed. Two final renders match, PNG CRC/decompression tests pass, 180 text boxes have zero pairwise overlaps, full and 300px inspections performed, and candidate saved to ../../scratch_iter4/. Detailed final evidence and recommendation: ../../STATE.md, Iter 4b section. The original planning notes below are historical and do not describe final counts or pending work.

Spec: ../PLAN.md section 3.2, ../research_v2.md, and the Iter 4 user request.

Implement inline in the initialized repo; no git, network, makefun, dependencies, or other projects.

- [ ] Write output contract test, observe absent-renderer failure.
- [ ] Author main.ts: bitmap glyphs, raster primitives, original scenes, factual data, audited layout, PNG encoder.
- [ ] Put literal main entrypoint into at least two apply_patch edits.
- [ ] Document every displayed fact, source, and event/report date in stories.md.
- [ ] Render twice and run contract/CRC/decompression/determinism checks; independently hash source twice.
- [ ] Inspect all comparison images, candidate and 300px thumbnail; correct overflow without truncation.
- [ ] Save verified candidate immediately in scratch_iter4 and write honest final STATE.md assessment.

Editorial constraint: supplied research verifies only 26 independent stories. Do not relabel unverified material or count repeated figures/date checks as extra stories. Pending coordinator facts, publish an honest 26-story candidate with 10 also-list entries, report failure of 34/18 requirements, and recommend against submission if quality is insufficient.

Layout budget: banner 26, masthead to 105, numbers to 174, heroes to 433, cards to 733, three exclusive briefs to 789, map and also-list to 909, date check to 990, footer to 1024. Every text box throws on overflow or an unsupported glyph. No ellipses or silent cropping.
