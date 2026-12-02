/**
 * Worker entry point. The whole site is a static mirror in public/
 * (see scratch/mirror.py); this Worker just delegates every request to the
 * ASSETS binding, which also serves public/404.html for unmatched routes.
 */
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
