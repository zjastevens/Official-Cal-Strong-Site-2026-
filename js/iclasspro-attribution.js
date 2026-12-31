(function () {
    var iclassproDomain = "iclasspro.com";
    var originRefKey = "icp_origin_ref";

    function isIclassproHost(hostname) {
        return hostname === iclassproDomain || hostname.endsWith("." + iclassproDomain);
    }

    function isTrackedHost(hostname) {
        return hostname === window.location.hostname || isIclassproHost(hostname);
    }

    function addMissingParams(url, params) {
        for (const [key, value] of Object.entries(params)) {
            if (!url.searchParams.has(key)) {
                url.searchParams.set(key, value);
            }
        }
    }

    function isCurrentPage(url) {
        return (
            url.hostname === window.location.hostname &&
            url.pathname === window.location.pathname &&
            url.search === window.location.search
        );
    }

    function trackedUrl(rawUrl, params, hostFilter) {
        if (!rawUrl) {
            return null;
        }

        try {
            const url = new URL(rawUrl, window.location.origin);

            if (!hostFilter(url.hostname) || isCurrentPage(url)) {
                return null;
            }

            addMissingParams(url, params);
            const nextUrl = url.toString();

            return nextUrl === rawUrl ? null : nextUrl;
        } catch {
            return null;
        }
    }

    function setOriginRef(params) {
        const referrer = document.referrer;

        if (referrer) {
            try {
                const referrerUrl = new URL(referrer);

                if (referrerUrl.hostname !== window.location.hostname) {
                    params[originRefKey] = referrerUrl.hostname;
                    return;
                }
            } catch {}
        }

        if (!params.icp_origin_ref && params.utm_source) {
            params[originRefKey] = params.utm_source;
        }
    }

    function currentParams() {
        const params = {};

        new URLSearchParams(window.location.search).forEach((value, key) => {
            if (value !== "") {
                params[key] = value;
            }
        });

        if (Object.keys(params).length > 0) {
            setOriginRef(params);
        }

        return params;
    }

    function updateLinks(params) {
        document.querySelectorAll("a[href]").forEach((link) => {
            const nextHref = trackedUrl(link.href, params, isTrackedHost);

            if (nextHref !== null) {
                link.href = nextHref;
            }
        });

        document.querySelectorAll("iframe[src]").forEach((frame) => {
            const nextSrc = trackedUrl(frame.src || "", params, isIclassproHost);

            if (nextSrc !== null) {
                frame.src = nextSrc;
            }
        });
    }

    function handleClick(event) {
        if (!(event.target instanceof Element)) {
            return;
        }

        const link = event.target.closest("a[href]");

        if (!link || !link.href) {
            return;
        }

        const nextHref = trackedUrl(link.href, currentParams(), isTrackedHost);

        if (nextHref !== null) {
            link.href = nextHref;
        }
    }

    function syncLinks() {
        updateLinks(currentParams());
    }

    if (!window.__icpJourney) {
        window.__icpJourney = true;
        document.addEventListener("click", handleClick, true);

        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", syncLinks);
        }

        syncLinks();
    }
})();
