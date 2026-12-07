# NDA 2023 (I and II) — Mathematics and GAT

Hand transcription of the English side of the scanned question booklets, built into prod-load JSON by `source/build2023.py`
(modules `im01/im02`, `iim01/iim02`, `ie01/ig01`, `iie01/iig01`).

- NDA I 2023: Maths (booklet set per the file) and GAT set A (ASGT-F-ENG).
- NDA II 2023: Maths and GAT set A (DFTK-F-TAG; photographed scan, English pages only).
- Keys are DP-solved (`key:dp_solved`, `official_opt` null). Items needing a second look are listed under `flags` in each JSON
  (I Maths 6, II Maths 5, I GAT 10, II GAT 20).
- All 540 questions are active. Nine source-defect items (NDA_I_2023_MATHS_003, 013, 035, 036, 081, 117; NDA_II_2023_GK_087, 133, 135)
  were rewritten with a minimal DP adaptation so each has exactly one correct option (e.g. option corrected, missing condition `AB>BC` added,
  identical sphere mass, "Stainless Steel" replaced by "Iron"). They are DP-adapted versions, not verbatim UPSC text.
- Figures: no image files. Figure items (NDA I 2023 GAT Q51, 54, 85, 86, 128; NDA II 2023 GAT Q59, 109, 116, 131) carry text descriptions of the diagram.
- Outputs: `nda_maths/prod_load/nda_{i,ii}_2023_maths.json`, `nda_gat/prod_load/nda_{i,ii}_2023_gat.json`.
