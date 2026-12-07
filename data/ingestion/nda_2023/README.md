# NDA 2023 (I and II) — Mathematics and GAT

Hand transcription of the English side of the scanned question booklets, built into prod-load JSON by `source/build2023.py`
(modules `im01/im02`, `iim01/iim02`, `ie01/ig01`, `iie01/iig01`).

- NDA I 2023: Maths (booklet set per the file) and GAT set A (ASGT-F-ENG).
- NDA II 2023: Maths and GAT set A (DFTK-F-TAG; photographed scan, English pages only).
- Keys are DP-solved (`key:dp_solved`, `official_opt` null). Items needing a second look are listed under `flags` in each JSON
  (I Maths 6, II Maths 5, I GAT 10, II GAT 20).
- Withheld (inactive, `content_status = WITHHELD`):
  - NDA_I_2023_MATHS_003 — 1011 in binary is 1111110011; option (d) as printed has 9 digits.
  - NDA_I_2023_MATHS_013 — third row printed as x+a, x+b, x+3; the determinant is not a constant as printed (intended x+c gives 0).
  - NDA_I_2023_MATHS_035 and 036 — the triangle conditions fit two triangles, and both perimeters are options.
  - NDA_I_2023_MATHS_081 — the correct value (pi+2)/(pi-2) is not among the options.
  - NDA_I_2023_MATHS_117 — the correct probability 16/35 is not an option.
  - NDA_II_2023_GK_087 — options (a) and (d) both state the boiling condition.
  - NDA_II_2023_GK_133 — an elastic collision in which the first sphere stops cannot occur (momentum gives 40 m/s, energy is not conserved).
  - NDA_II_2023_GK_135 — whether stainless steel is attracted by a magnet depends on its grade.
- Figures: no image files. Figure items (NDA I 2023 GAT Q51, 54, 85, 86, 128; NDA II 2023 GAT Q59, 109, 116, 131) carry text descriptions of the diagram.
- Outputs: `nda_maths/prod_load/nda_{i,ii}_2023_maths.json`, `nda_gat/prod_load/nda_{i,ii}_2023_gat.json`.
