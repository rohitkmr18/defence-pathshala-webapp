-- Two paid quiz questions were split in the wrong place when they were imported: the stem was cut
-- short, the options shifted, and in Physics the marked answer showed as wrong. Safe to re-run.
-- Each update names the damaged text, so a question that was already repaired is left alone.
begin;

update dp_learn.question set
  stem = 'For a concave mirror, a real object is between F and C. Which image is formed?',
  options = array['Virtual, upright and enlarged behind the mirror', 'Real, inverted and enlarged beyond C',
    'Real, inverted and diminished between F and C', 'Real, inverted and the same size at C'],
  correct = 1,
  explanation = 'The reflected rays meet in front of the mirror beyond C. The image is real and inverted, and |m| is greater than 1.'
where activity = 'phyrev-m3-9' and ordinal = 1 and stem = 'For a concave mirror, a real object is between F and';

update dp_learn.question set
  stem = 'Two statements: 1. Proteins contain amino acids linked by peptide bonds. 2. A nucleotide contains a base, a sugar and phosphate. Which is/are correct?',
  options = array['1 only', '2 only', 'Both', 'Neither'],
  correct = 2
where activity = 'biorev-1-12' and ordinal = 4 and stem = 'Two statements: 1. Proteins contain amino acids linked by peptide bonds. 2.';

commit;
