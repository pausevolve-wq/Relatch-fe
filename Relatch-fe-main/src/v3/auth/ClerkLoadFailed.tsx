// 2026-12-02 (Relatch Issues: "Intermittent Clerk UI load failure on live app"). What the account buttons show
// when Clerk could not start.
//
// Why Sign in / Sign up vanished: ClerkProvider loads two scripts from clerk.relatch.online, clerk-js and then
// @clerk/ui (with its own chunks). Each has a fixed wait (scriptLoadTimeout, 15 s by default). If @clerk/ui is not
// in by then, @clerk/react throws failed_to_load_clerk_ui (from getClerkUIEntryChunk) and abandons the WHOLE load:
// its status becomes "error", so every <Show when="signed-out"> / <Show when="signed-in"> draws nothing, and it
// never tries again. A slow phone that is still busy with our own bundle is the easy way to miss 15 s.
//
// main.tsx now gives the scripts 30 s. If they still don't arrive, this takes the buttons' place: a Retry that
// reloads the page (the only way to restart Clerk), and one `clerk_load_failed` event so it shows in PostHog
// instead of only in a console. It never reloads by itself: someone mid-skill without an account would lose it.
import { useEffect } from 'react';
import { ClerkFailed } from '@clerk/react';
import { captureEvent } from '../../analytics';

// The header and the sidebar both draw this: report once per page load
let reported = false;

function Report() {
  useEffect(() => {
    if (reported) return;
    reported = true;
    captureEvent('clerk_load_failed', {});
  }, []);
  return null;
}

export function ClerkLoadFailed({ className }: { className?: string }) {
  return (
    <ClerkFailed>
      <Report />
      <button type="button" onClick={() => window.location.reload()} className={className} title="Sign-in didn't load. Reload the page to try again.">
        Retry sign-in
      </button>
    </ClerkFailed>
  );
}
