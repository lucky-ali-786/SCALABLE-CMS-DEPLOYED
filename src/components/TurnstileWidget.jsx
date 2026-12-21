import React, {
  forwardRef,
  memo,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';

const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const TURNSTILE_SCRIPT_SELECTOR =
  'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]';

let turnstileScriptPromise = null;

function loadTurnstileScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('window unavailable'));
  }

  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }

  if (turnstileScriptPromise) {
    return turnstileScriptPromise;
  }

  turnstileScriptPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector(TURNSTILE_SCRIPT_SELECTOR);
    const script = existingScript || document.createElement('script');

    const handleLoad = () => {
      if (window.turnstile) {
        resolve(window.turnstile);
      } else {
        turnstileScriptPromise = null;
        reject(new Error('Turnstile API unavailable after script load'));
      }
    };

    const handleError = () => {
      turnstileScriptPromise = null;
      reject(new Error('Failed to load Turnstile script'));
    };

    script.addEventListener('load', handleLoad, { once: true });
    script.addEventListener('error', handleError, { once: true });

    if (!existingScript) {
      script.src = TURNSTILE_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    } else if (window.turnstile) {
      script.removeEventListener('load', handleLoad);
      script.removeEventListener('error', handleError);
      resolve(window.turnstile);
    }
  });

  return turnstileScriptPromise;
}

const TurnstileWidgetBase = forwardRef(function TurnstileWidget(
  { siteKey, theme = 'dark', onVerify, onExpire, onError, onTimeout },
  ref
) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const onVerifyRef = useRef(onVerify);
  const onExpireRef = useRef(onExpire);
  const onErrorRef = useRef(onError);
  const onTimeoutRef = useRef(onTimeout);

  useEffect(() => {
    onVerifyRef.current = onVerify;
    onExpireRef.current = onExpire;
    onErrorRef.current = onError;
    onTimeoutRef.current = onTimeout;
  });

  useImperativeHandle(
    ref,
    () => ({
      reset() {
        if (window.turnstile && widgetIdRef.current !== null) {
          try {
            window.turnstile.reset(widgetIdRef.current);
          } catch {
            return;
          }
        }
      },
      remove() {
        if (window.turnstile && widgetIdRef.current !== null) {
          try {
            window.turnstile.remove(widgetIdRef.current);
          } catch {
            return;
          } finally {
            widgetIdRef.current = null;
          }
        }
      },
    }),
    []
  );

  useEffect(() => {
    if (!siteKey) return undefined;

    let cancelled = false;
    const normalizedTheme = theme === 'light' ? 'light' : 'dark';

    const cleanupWidget = () => {
      if (window.turnstile && widgetIdRef.current !== null) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          widgetIdRef.current = null;
          return;
        }
        widgetIdRef.current = null;
      }
    };

    const renderWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      if (widgetIdRef.current !== null) return;

      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: normalizedTheme,
        callback: (token) => {
          onVerifyRef.current?.(token);
        },
        'expired-callback': () => {
          onExpireRef.current?.();
        },
        'error-callback': (errorCode) => {
          console.warn('Turnstile verification error:', errorCode);
          onErrorRef.current?.(errorCode);
        },
        'timeout-callback': () => {
          console.warn('Turnstile verification timed out');
          onTimeoutRef.current?.();
        },
      });
    };

    if (window.turnstile) {
      renderWidget();
    } else {
      loadTurnstileScript()
        .then(renderWidget)
        .catch(() => {
          if (!cancelled) {
            console.warn('Turnstile script failed to load');
            onErrorRef.current?.('script-load-failed');
          }
        });
    }

    return () => {
      cancelled = true;
      cleanupWidget();
    };
  }, [siteKey, theme]);

  return (
    <div
      ref={containerRef}
      className="min-h-[65px] w-[300px] flex items-center justify-center"
    />
  );
});

TurnstileWidgetBase.displayName = 'TurnstileWidget';

const TurnstileWidget = memo(TurnstileWidgetBase);

export default TurnstileWidget;
