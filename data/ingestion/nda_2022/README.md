# NDA 2022 (cycles I and II) — Mathematics and GAT

Hand transcription of NDA/NA (I) 2022 from a third-party solved-paper reprint (English), built into prod-load JSON by `source/build2022.py`
(modules `im01`–`im05`, `ie01`–`ie03`, `ig01`–`ig05`). Regenerate with `python3 build2022.py` and copy the two JSONs into
`nda_maths/prod_load` and `nda_gat/prod_load`.

- 120 Maths + 150 GAT (50 English, 100 GK). Keys are DP-solved (`key:dp_solved`, `official_opt` null). The publisher's printed key is used only as a cross-check.
- Key differences from the printed key (DP key kept, listed under `flags`): ENG Q4, Q5, Q9 (DP key "No error"), GK Q101 (DP key "statecraft").
- Withheld for source defects (`content_status=WITHHELD`, inactive): Maths Q27 (two values of C satisfy the condition) and Q42 (statement 1 is true as an implication; proposed fix "⇒" to "⇔"); GK Q57 (milk and sugar are both non-solutions) and Q130 (Mizoram and Manipur both had a railhead before 2021).
- No figures in cycle I.

## Cycle II (NDA II 2022)

Hand transcription of the English side of the scanned booklets (Maths set A DFRG-S-MTH; GAT set A DFRG-U-TAG), modules `iim01`–`iim05`, `iie01`, `iig01`–`iig05`.
Build with `python3 build2022.py II maths` and `python3 build2022.py II gat`; outputs are `nda_ii_2022_maths.json` (120 Q) and `nda_ii_2022_gat.json` (150 Q: 50 English, 100 GK).
Keys are DP-solved (`key:dp_solved`, `official_opt` null); web sources were used only as a cross-check, UPSC's key was not reachable.

- Four printed items had a source defect and were minimally reworded by DP (founder-delegated, 2026-12-13): each carries tag `edit:dp_adapted`, `source_version = dp-adapted-v1` and an "Adapted by DP" line in its explanation, and is active. The fixes live in the source modules, so re-running the build keeps them.

| Question | Change |
|---|---|
| NDA_II_2022_MATHS_021 | option (c) `7D > 12d` -> `7D < 12d` (a) |
| NDA_II_2022_MATHS_058 | stem adds "and C lies to the right of the y-axis" (a) |
| NDA_II_2022_ENG_039 | part (b) "a honest" -> "an honest" (c) |
| NDA_II_2022_GK_110 | stem "C4H8" -> "The open-chain hydrocarbon C4H8" (b) |

- Key decision: GK Q53 is keyed Plassey (b), the answer in most published solutions and the standard date for formal Company rule; dry ice (Q109, sublimation) and Q125 (Kalibangan) confirmed.
- Flagged for reference only (`flags`; all active, assumption stated in the explanation): Maths Q82, Q103, Q104, Q106.
- NDA I 2022 Spotting Errors items that used the off-list nodes Pronouns, Prepositions and Parallelism were moved to the valid node Word Form and Confusables (no other change to the cycle I files).
- No figures. Linked sets: Maths Q116-117 and Q118-120 (markdown tables).
