import { config } from "zod";

/**
 * Import this next to "zod" wherever a schema is defined. By default Zod tests whether it may compile validators with
 * `new Function`, which our Content Security Policy blocks and the browser reports as a violation.
 * Don't re-export `z` from here instead: that keeps all of Zod in the bundle (about 100 KB more).
 */
config({ jitless: true });
