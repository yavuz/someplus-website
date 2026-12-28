(() => {
  const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  const origins = ['https://someplus.work', 'https://ezan.someplus.work'];
  const excludedPath = /^\/(?:api|demo|ezan\/(?:audio|review))(?:\/|$)/;

  window.someplusBeforeTrack = (type, payload) => {
    if (type !== 'event' || !payload?.url) return null;

    try {
      const page = new URL(payload.url);
      if (!origins.includes(page.origin) || excludedPath.test(page.pathname)) return null;

      const campaign = new URLSearchParams();
      for (const key of campaignKeys) {
        const value = page.searchParams.get(key);
        if (value) campaign.set(key, value.slice(0, 100));
      }
      page.search = campaign.toString();
      page.hash = '';

      let referrer = '';
      if (payload.referrer) {
        try {
          const source = new URL(payload.referrer);
          if (source.protocol === 'https:' || source.protocol === 'http:') {
            referrer = source.origin + source.pathname;
          }
        } catch {
          // An invalid referrer should not suppress the page view.
        }
      }
      return { ...payload, url: page.href, referrer };
    } catch {
      return null;
    }
  };
})();
