import { describe, expect, test } from "vitest";
import { buildDrugs, insight, parseCsv, parseTop, pctText, seriousPct } from "./rules";

const WEEKLY = `drug,ingredient_rxcui,week,reports,median_week,x_median,top_sender,top_sender_pct,usual_pct,is_spike,is_batch
semaglutide,1991302,2026-04-27,2195,377.0,5.8,NOVO NORDISK,97,90,true,true
semaglutide,1991302,2026-04-20,7725,377.0,20.5,NOVO NORDISK,99,90,true,true
semaglutide,1991302,2026-01-05,300,377.0,0.8,NOVO NORDISK,60,90,false,false
hydrocodone,5489,2026-01-19,86,27.0,3.2,PURDUE,49,32,true,false
`;
const PROFILE = `drug,ingredient_rxcui,window,reports,people,serious_death,serious_hospital,serious_other,serious_none,rep_hcp,rep_consumer,rep_lawyer,rep_not_stated,top_sender,top_sender_pct,lag_median_days,lag_filled_pct,us_pct,ind_with_row,ind_unknown,ind_top_json
semaglutide,1991302,all,20892,15000,10,90,100,800,100,700,50,150,NOVO NORDISK,90.0,30,50.0,80.0,500,100,"[[""Weight decreased"", 50], [""Type 2 diabetes mellitus"", 40]]"
semaglutide,1991302,q1,4335,4000,1,2,3,4,5,6,7,8,NOVO NORDISK,70.0,,0.0,,0,0,[]
hydrocodone,5489,all,849,800,100,100,100,549,400,200,10,239,PURDUE,30.5,200,40.0,60.0,10,5,[]
`;

describe("FAERS drug analytics rules (F-A1)", () => {
  test("CSV: quoted JSON with doubled quotes and empty fields", () => {
    const rows = parseCsv(PROFILE);
    expect(rows).toHaveLength(3);
    expect(JSON.parse(rows[0].ind_top_json)).toEqual([["Weight decreased", 50], ["Type 2 diabetes mellitus", 40]]);
    expect(rows[1].lag_median_days).toBe("");
  });

  test("drugs: weeks sorted by date, both windows attached, most reports first", () => {
    const drugs = buildDrugs(parseCsv(WEEKLY), parseCsv(PROFILE));
    expect(drugs.map((d) => d.drug)).toEqual(["semaglutide", "hydrocodone"]);
    expect(drugs[0].weeks.map((w) => w.week)).toEqual(["2026-01-05", "2026-04-20", "2026-04-27"]);
    expect(drugs[0].q1?.reports).toBe(4335);
    expect(drugs[0].q1?.lagMedianDays).toBeNull();
    expect(drugs[0].all?.indications.top[0]).toEqual(["Weight decreased", 50]);
  });

  test("serious share = death + hospital + other serious over reports", () => {
    const [sema] = buildDrugs(parseCsv(WEEKLY), parseCsv(PROFILE));
    expect(seriousPct(sema.all!)).toBe(1); // 200 of 20,892
  });

  test("insight: batch weeks first, then spikes, else none", () => {
    const [sema, hydro] = buildDrugs(parseCsv(WEEKLY), parseCsv(PROFILE));
    expect(insight(sema)).toBe("▲ 2 batch weeks · NOVO NORDISK 99%");
    expect(insight(hydro)).toBe("1 spike week · mixed senders");
    expect(insight(sema, "q1")).toBe("No spike weeks"); // the April batch weeks are not in the Q1 file
  });

  test("R20: a bad ind_top_json cell gives an empty list; a missing percent shows –", () => {
    expect(parseTop('[["Obesity",12],["Type 2 diabetes",3]]')).toEqual([["Obesity", 12], ["Type 2 diabetes", 3]]);
    expect(parseTop("{not json")).toEqual([]);
    expect(parseTop('{"a":1}')).toEqual([]);
    expect(parseTop(undefined)).toEqual([]);
    expect(pctText(null)).toBe("–");
    expect(pctText(85)).toBe("85%");
  });
});
