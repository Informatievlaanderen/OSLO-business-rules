// IBM ODM Business Action Language (BAL)
// Rule: Parkeerkaart-1999 — Toekenning van de parkeerkaart voor personen met een handicap
// MB 7 mei 1999, art. 1, 1°

rule Parkeerkaart-1999 {
  when {
    // Eén van de negen categorieën moet voldoen
    exists (
      // a) Blijvende invaliditeit ≥ 80%
      invaliditeit >= 80 or
      // b) Invaliditeit onderste ledematen ≥ 50%
      ondersteLedematen >= 50 or
      // c) Verlamd of geamputeerd bovenste ledematen
      verlammingBovensteLedematen == true or
      // d) Vermindering zelfredzaamheid ≥ 12 punten
      zelfredzaamheid >= 12 or
      // e) Vermindering verplaatsing ≥ 2 punten
      verplaatsing >= 2 or
      // f) Kind: mobiliteit en verplaatsing ≥ 2 punten
      kindMobiliteit >= 2 or
      // g) Kind: verplaatsing ≥ 2 punten
      kindVerplaatsing >= 2 or
      // h) Oorlogsinvaliditeit ≥ 50%
      oorlogsinvaliditeit >= 50 or
      // i) BelRAI ADL-score of IADL-vervoer hulpcode
      belraiAdlScore >= 1 or belraiIadlVervoer >= 1
    )
  }
  then {
    set parkeerkaartToegekend = true;
  }
}