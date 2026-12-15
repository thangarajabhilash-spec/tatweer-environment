// PostHog analytics and screen replays, for the hosted site only. Shared by the main app and the field app.
// The token is public by design: it can send events but not read them.
// Replays hide everything typed into forms, and anything marked class="ph-no-capture".
"use strict";
let track = () => {};
if (!["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) {
  // PostHog's loader, unchanged
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
  posthog.init("phc_pPzMM3M9aWBWeEjHY2U3oM5P3USqSKMSaHwMWV26JXpU", {
    api_host: "https://eu.i.posthog.com",
    defaults: "2026-08-30",
    capture_pageview: false,   // screens live after the #, so they are counted below
    session_recording: { maskAllInputs: true },
  });
  track = (name, props) => posthog.capture(name, props);

  // One page view per screen, with record ids left out so visits to the same screen add up
  const screen = () => location.pathname + (location.hash || (location.pathname === "/" ? "#/home" : ""))
    .replace(/(projects|plots|credits)\/[^/]+/g, "$1/:id");
  let last;
  const view = () => { const s = screen(); if (s !== last) track("$pageview", { screen: last = s }); };
  window.addEventListener("hashchange", view);
  view();
}

// What people get done, named from the request that did it
const ACTIONS = [
  ["POST", /^projects$/, "project created"],
  ["DELETE", /^projects\/[^/]+$/, "project deleted"],
  ["POST", /^projects\/[^/]+\/plots$/, "plot created"],
  ["POST", /^projects\/[^/]+\/import$/, "plots imported"],
  ["DELETE", /^plots\/[^/]+$/, "plot deleted"],
  ["POST", /^plots\/[^/]+\/assess$/, "assessment started"],
  ["POST", /^plots\/[^/]+\/feedback$/, "feedback saved"],
  ["POST", /^projects\/[^/]+\/credits$/, "credit progress recorded"],
];
function trackRequest(method, path) {
  const a = ACTIONS.find(([m, re]) => m === method && re.test(path));
  if (a) track(a[2]);
}
