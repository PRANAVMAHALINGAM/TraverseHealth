/* Source: /home/phoenixpranav/JacHacks/jachacks/JacHacks-2026/main.jac */
import {__jacJsx, __jacSpawn} from "@jac/runtime";
import "./styles/global.css";
import { useState } from "@jac/runtime";
import { __jacCallFunction } from "@jac/runtime";
import { useEffect } from "@jac/runtime";
class SessionResult {
  constructor(props = {}) {
    this.urgency = (props.hasOwnProperty("urgency") ? props.urgency : null);
    this.specialty = (props.hasOwnProperty("specialty") ? props.specialty : null);
    this.summary = (props.hasOwnProperty("summary") ? props.summary : null);
    this.prep = (props.hasOwnProperty("prep") ? props.prep : null);
    this.providers = (props.hasOwnProperty("providers") ? props.providers : null);
  }
  static __from_wire(d) {
    if (((d === null) || (d === undefined)))     return d;
    if (d.providers)     d.providers = d.providers.map(x => ProviderInfo.__from_wire(x));
    return new SessionResult(d);
  }
  __to_wire() {
    return {"__type__": "SessionResult", "urgency": this.urgency, "specialty": this.specialty, "summary": this.summary, "prep": this.prep, "providers": (this.providers ? this.providers.map(x => x.__to_wire()) : [])};
  }
}
class ProviderInfo {
  constructor(props = {}) {
    this.name = (props.hasOwnProperty("name") ? props.name : null);
    this.specialty = (props.hasOwnProperty("specialty") ? props.specialty : null);
    this.distance_miles = (props.hasOwnProperty("distance_miles") ? props.distance_miles : null);
    this.insurance_ok = (props.hasOwnProperty("insurance_ok") ? props.insurance_ok : null);
    this.phone = (props.hasOwnProperty("phone") ? props.phone : null);
    this.open_now = (props.hasOwnProperty("open_now") ? props.open_now : null);
    this.directions_url = (props.hasOwnProperty("directions_url") ? props.directions_url : null);
    this.address = (props.hasOwnProperty("address") ? props.address : null);
  }
  static __from_wire(d) {
    if (((d === null) || (d === undefined)))     return d;
    return new ProviderInfo(d);
  }
  __to_wire() {
    return {"__type__": "ProviderInfo", "name": this.name, "specialty": this.specialty, "distance_miles": this.distance_miles, "insurance_ok": this.insurance_ok, "phone": this.phone, "open_now": this.open_now, "directions_url": this.directions_url, "address": this.address};
  }
}
function app() {
  const [symptomText, setSymptomText] = useState("Chest tightness and shortness of breath for 3 days. On Lisinopril. Blue Cross insurance. Ann Arbor, Michigan.");
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [transcript, setTranscript] = useState("");
  const [uploadName, setUploadName] = useState("");
  const [result, setResult] = useState(new SessionResult());
  function start_voice() {
    setTranscript("Voice note captured for demo flow.");
  }
  function handle_upload() {
    setUploadName("symptoms.pdf");
  }
  async function handle_run() {
    setResult(await SessionResult.__from_wire(await __jacCallFunction("run_traverse", {"raw_input": symptomText, "language": selectedLanguage})));
  }
  useEffect(() => {
    (async () => {
      setResult(await SessionResult.__from_wire(await __jacCallFunction("run_traverse", {"raw_input": symptomText, "language": selectedLanguage})));
    })();
  }, []);
  return __jacJsx("div", {"className": "min-h-screen bg-background text-foreground"}, [__jacJsx("div", {"className": "mx-auto max-w-6xl px-4 py-8 lg:px-8"}, [__jacJsx("section", {"className": "rounded-[28px] border border-border bg-[linear-gradient(135deg,#0f6cbd_0%,#0ea5a4_100%)] p-8 text-white shadow-card lg:p-10"}, [__jacJsx("div", {"className": "inline-flex rounded-full bg-white/15 px-4 py-1 text-sm font-semibold"}, ["Traverse Health"]), __jacJsx("h1", {"className": "mt-4 text-4xl font-extrabold leading-tight lg:text-5xl"}, ["Find the right care and nearby in-network providers in your language."]), __jacJsx("p", {"className": "mt-4 max-w-3xl text-white/90"}, ["Patient-centered healthcare navigation built with Jac, graph-native persistence, and by llm() reasoning."])]), __jacJsx("section", {"className": "mt-8 grid gap-8 lg:grid-cols-2"}, [__jacJsx("div", {"className": "rounded-[24px] border border-border bg-card p-6 shadow-soft"}, [__jacJsx("h2", {"className": "text-2xl font-bold"}, ["Patient intake"]), __jacJsx("p", {"className": "mt-2 text-sm text-muted-foreground"}, ["Text, voice, and document-assisted symptom capture."]), __jacJsx("div", {"className": "mt-5 space-y-4"}, [__jacJsx("div", {"className": "w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm"}, ["Language:", selectedLanguage]), __jacJsx("div", {"className": "min-h-[180px] w-full rounded-[20px] border border-border bg-background px-4 py-4 text-sm leading-6"}, [symptomText]), __jacJsx("div", {"className": "grid gap-3 sm:grid-cols-3"}, [__jacJsx("button", {"onClick": start_voice, "className": "rounded-2xl border border-border bg-muted px-4 py-3 text-sm font-semibold transition hover:bg-card-hover"}, ["🎙️ Use mic"]), __jacJsx("button", {"onClick": handle_upload, "className": "rounded-2xl border border-border bg-muted px-4 py-3 text-sm font-semibold transition hover:bg-card-hover"}, ["📄 Upload document"]), __jacJsx("button", {"onClick": handle_run, "className": "rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"}, ["Run Traverse"])]), (transcript && __jacJsx("div", {"className": "rounded-2xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm text-cyan-700"}, [transcript])), (uploadName && __jacJsx("div", {"className": "rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"}, ["Document attached for intake review."]))])]), __jacJsx("div", {"className": "rounded-[24px] border border-border bg-card p-6 shadow-soft"}, [__jacJsx("h2", {"className": "text-2xl font-bold"}, ["Demo outcome"]), __jacJsx("p", {"className": "mt-2 text-sm text-muted-foreground"}, ["Traverse Health is configured for urgent cardiology routing in Ann Arbor."]), __jacJsx("div", {"className": "mt-5 space-y-4"}, [__jacJsx("div", {"className": "inline-flex rounded-full border border-amber-200 bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700"}, [result.urgency]), __jacJsx("div", {"className": "rounded-2xl bg-muted p-4"}, [__jacJsx("div", {"className": "text-xs font-semibold uppercase tracking-wide text-muted-foreground"}, ["Recommended specialty"]), __jacJsx("div", {"className": "mt-2 text-lg font-bold"}, [result.specialty])]), __jacJsx("div", {"className": "rounded-2xl border border-border bg-background p-4 text-sm leading-6"}, [result.summary])])])]), __jacJsx("section", {"className": "mt-8 rounded-[24px] border border-border bg-card p-6 shadow-soft"}, [__jacJsx("h2", {"className": "text-2xl font-bold"}, ["Top provider matches"]), __jacJsx("p", {"className": "mt-2 text-sm text-muted-foreground"}, ["Ranked nearby options with insurance fit and directions."]), __jacJsx("div", {"className": "mt-5 grid gap-4 lg:grid-cols-3"}, [__jacJsx("div", {"className": "rounded-[20px] border border-border bg-background p-4"}, [__jacJsx("div", {"className": "flex items-center justify-between gap-2"}, [__jacJsx("h3", {"className": "text-lg font-bold"}, ["Blue Heart Cardiology Associates"]), __jacJsx("span", {"className": "rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700"}, ["Insurance ✅"])]), __jacJsx("p", {"className": "mt-2 text-sm text-muted-foreground"}, ["2100 Huron Pkwy, Ann Arbor, MI"]), __jacJsx("div", {"className": "mt-3 flex flex-wrap gap-3 text-sm text-muted-foreground"}, [__jacJsx("span", {}, ["1.8 mi away"]), __jacJsx("span", {}, ["(734) 555-0101"]), __jacJsx("span", {}, ["Open now"])]), __jacJsx("a", {"href": "https://maps.google.com/?q=Blue+Heart+Cardiology+Ann+Arbor", "target": "_blank", "className": "mt-4 inline-flex rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"}, ["Directions"])]), __jacJsx("div", {"className": "rounded-[20px] border border-border bg-background p-4"}, [__jacJsx("div", {"className": "flex items-center justify-between gap-2"}, [__jacJsx("h3", {"className": "text-lg font-bold"}, ["Michigan Cardio Health Center"]), __jacJsx("span", {"className": "rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700"}, ["Insurance ✅"])]), __jacJsx("p", {"className": "mt-2 text-sm text-muted-foreground"}, ["3990 Jackson Rd, Ann Arbor, MI"]), __jacJsx("div", {"className": "mt-3 flex flex-wrap gap-3 text-sm text-muted-foreground"}, [__jacJsx("span", {}, ["3.1 mi away"]), __jacJsx("span", {}, ["(734) 555-0114"]), __jacJsx("span", {}, ["Open now"])]), __jacJsx("a", {"href": "https://maps.google.com/?q=Michigan+Cardio+Health+Center+Ann+Arbor", "target": "_blank", "className": "mt-4 inline-flex rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"}, ["Directions"])]), __jacJsx("div", {"className": "rounded-[20px] border border-border bg-background p-4"}, [__jacJsx("div", {"className": "flex items-center justify-between gap-2"}, [__jacJsx("h3", {"className": "text-lg font-bold"}, ["Washtenaw Heart and Vascular Clinic"]), __jacJsx("span", {"className": "rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600"}, ["Insurance ❌"])]), __jacJsx("p", {"className": "mt-2 text-sm text-muted-foreground"}, ["5301 McAuley Dr, Ypsilanti, MI"]), __jacJsx("div", {"className": "mt-3 flex flex-wrap gap-3 text-sm text-muted-foreground"}, [__jacJsx("span", {}, ["4.6 mi away"]), __jacJsx("span", {}, ["(734) 555-0199"]), __jacJsx("span", {}, ["Hours vary"])]), __jacJsx("a", {"href": "https://maps.google.com/?q=Washtenaw+Heart+and+Vascular+Clinic+Ann+Arbor", "target": "_blank", "className": "mt-4 inline-flex rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"}, ["Directions"])])])]), __jacJsx("section", {"className": "mt-8 grid gap-4 lg:grid-cols-2"}, [__jacJsx("div", {"className": "rounded-[24px] border border-border bg-card p-5 shadow-soft"}, [__jacJsx("div", {"className": "text-sm font-semibold"}, ["Pre-visit prep"]), __jacJsx("p", {"className": "mt-2 text-sm text-muted-foreground"}, [result.prep])]), __jacJsx("div", {"className": "rounded-[24px] border border-border bg-card p-5 shadow-soft"}, [__jacJsx("div", {"className": "text-sm font-semibold"}, ["Languages"]), __jacJsx("p", {"className": "mt-2 text-sm text-muted-foreground"}, ["English, Spanish, Chinese, Hindi, Arabic, and French are supported in the intake flow."])])])])]);
}
export {app};
if (typeof globalThis !== "undefined") { if (!globalThis.__jacEndpointEffects__) globalThis.__jacEndpointEffects__ = {}; Object.assign(globalThis.__jacEndpointEffects__, {"func:run_traverse": {"is_writer": false, "touches": ["*"]}}); };
//# sourceMappingURL=main.js.map
