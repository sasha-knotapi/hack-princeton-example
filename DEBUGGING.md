# Debugging Knot SDK Issues

## Issue Summary

You're seeing console warnings/errors that appear to be originating from within the Knot SDK itself, not from your application code.

## Error Analysis

### 1. ⚠️ postMessage Warning
```
Send postMessage when is not webview {name: 'nativeRequestResponse', eventProperties: {…}}
```

**What it means:**
- The Knot SDK is trying to communicate with a native mobile webview
- Your app is running in a regular browser, not a webview
- The SDK is detecting this and logging a warning

**Impact:** ⚠️ **Informational** - Not an error, just a log message
**Action:** None needed - this is expected behavior in a web browser

---

### 2. 📊 Segment Analytics Warnings
```
[ANALYTICS WARN] Segment device.id != SessionReplay deviceId
[ANALYTICS WARN] mergeUser deviceId != SessionReplay deviceId
```

**What it means:**
- Knot SDK uses Segment for analytics
- There's a device ID mismatch between two analytics systems
- This is an internal Knot SDK issue

**Impact:** ⚠️ **Low** - Analytics may be slightly inconsistent, but SDK should work
**Action:** Report to Knot support (not your code)

---

### 3. 🍪 Cookie/LocalStorage Logs
```
cookie undefined
localStorage 1762625247261
```

**What it means:**
- SDK is checking for stored session data
- Cookie is not set (expected on first visit)
- LocalStorage has a timestamp value

**Impact:** ✅ **None** - Normal behavior
**Action:** None needed

---

### 4. 🚨 **CRITICAL: Sentry Rate Limit**
```
POST https://o4506250551427072.ingest.us.sentry.io/api/.../envelope/ 429 (Too Many Requests)
```

**What it means:**
- Knot SDK is trying to send error reports to Sentry (error tracking service)
- Sentry is rate-limiting requests (too many errors being sent)
- This indicates the SDK might be encountering repeated errors

**Impact:** 🔴 **High** - SDK may be experiencing internal errors
**Action:** This needs investigation - see debugging steps below

---

## Is the SDK Working?

**Key Questions to Answer:**

1. ✅ Does the SDK modal open when you click "Open Knot SDK"?
2. ✅ Can you see the merchant list inside the SDK?
3. ✅ Can you attempt to log in to a test merchant?
4. ❌ Are you seeing error callbacks in your Events Log?

## Debugging Steps

### Step 1: Check SDK Initialization

Add this enhanced logging to `src/main.js`:

```javascript
// Before knotapi.open(config)
console.log('═══════════════════════════════════════');
console.log('🔍 KNOT SDK DEBUG INFO');
console.log('═══════════════════════════════════════');
console.log('Session ID:', sessionId);
console.log('Client ID:', clientId);
console.log('Environment:', environment);
console.log('Product:', product);
console.log('Entry Point:', entryPoint);
console.log('Merchant IDs:', merchantIds);
console.log('SDK Version:', KnotapiJS.version || 'unknown');
console.log('═══════════════════════════════════════');

knotapi.open(config);
```

### Step 2: Monitor Network Requests

1. Open Chrome DevTools → **Network** tab
2. Filter by "knot" or "api"
3. Look for:
   - ✅ Successful session creation (should be 200)
   - ❌ Any 4xx or 5xx errors
   - ⏱️ Slow requests (>3 seconds)

**Take screenshots of:**
- Any failed requests (red)
- Request headers
- Response bodies

### Step 3: Check Console Filters

The messages you're seeing might be debug logs. Check if they're warnings or errors:

```javascript
// Add this to see what console level they are
console.log('Console levels:', {
    log: '✅ Info',
    warn: '⚠️ Warning',
    error: '🚨 Error'
});
```

### Step 4: Test SDK Callbacks

Your SDK should trigger these callbacks - verify which ones fire:

```javascript
onSuccess: (product, details) => {
    console.log('✅ SUCCESS CALLBACK FIRED');
    console.log('Product:', product);
    console.log('Details:', details);
    addEventLog('success', 'SUCCESS', `Card switched successfully at ${details.merchantName}`);
},
onError: (product, errorCode, message) => {
    console.log('🚨 ERROR CALLBACK FIRED');
    console.log('Product:', product);
    console.log('Error Code:', errorCode);
    console.log('Message:', message);
    addEventLog('error', 'ERROR', `${errorCode}: ${message}`);
},
onEvent: (product, event, merchant, merchantId, payload, taskId) => {
    console.log('📊 EVENT CALLBACK FIRED');
    console.log('Event:', event);
    console.log('Merchant:', merchant);
    console.log('Payload:', payload);
    const details = merchant ? `Merchant: ${merchant} (ID: ${merchantId})` : 'Event triggered';
    addEventLog('', event, details);
},
```

### Step 5: Check SDK Iframe

The Knot SDK loads in an iframe. Inspect it:

1. Open DevTools → **Elements** tab
2. Look for `<iframe>` elements
3. Check iframe attributes:
   - `src` should point to Knot domain
   - Should have proper `sandbox` attributes

### Step 6: Verify Session Response

Check what your backend is returning:

```bash
# Test session creation directly
curl -X POST http://localhost:3000/api/session/create \
  -H "Content-Type: application/json" \
  -d '{
    "external_user_id": "debug_user",
    "type": "card_switcher",
    "card_id": "debug_card"
  }'
```

Expected response:
```json
{
  "session_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
}
```

## Common Issues & Solutions

### Issue: SDK Doesn't Open

**Symptoms:**
- No modal appears
- No iframe in DOM
- `onError` callback fires immediately

**Solutions:**
1. Check client ID matches environment
2. Verify session was created successfully
3. Check browser console for blocked resources
4. Disable ad blockers/privacy extensions

### Issue: "INVALID_SESSION" Error

**Symptoms:**
- SDK opens briefly then closes
- Error in Events Log: "INVALID_SESSION"

**Solutions:**
1. Verify session ID is being passed correctly
2. Check `KNOT_ENVIRONMENT` matches SDK `environment`
3. Ensure session wasn't already used (sessions are single-use)
4. Verify credentials are for correct environment

### Issue: SDK Opens But Shows Error Page

**Symptoms:**
- Modal opens
- Shows "Something went wrong" message

**Solutions:**
1. Check Network tab for 401/403 errors
2. Verify domain is allowlisted in Knot Dashboard
3. Check CORS headers in browser console
4. Try clearing browser cache and cookies

## Sentry 429 Investigation

The **429 Too Many Requests** to Sentry is concerning. This means:

1. **SDK is encountering errors** internally and trying to report them
2. **Too many errors** are being sent, hitting Sentry's rate limit
3. **This is NOT your fault** - it's happening inside Knot SDK

### What to Check:

```javascript
// Count how many times SDK opens
let sdkOpenCount = 0;

const openKnotSDK = async () => {
    sdkOpenCount++;
    console.log(`🔢 SDK Open Attempt #${sdkOpenCount}`);
    
    // Rest of your code...
};
```

**If `sdkOpenCount` is high (>10):**
- SDK might be in an error loop
- Check if you're accidentally calling `knotapi.open()` multiple times
- Verify button click handler isn't firing repeatedly

### Network Analysis for Sentry Errors:

1. Open Network tab
2. Filter by "sentry.io"
3. Look at request payloads to see what errors are being sent
4. Take screenshots of the error details

## Information to Report to Knot Support

If the SDK is genuinely not working, provide Knot support with:

### 1. Environment Details
```
- SDK Version: knotapi-js@next
- Browser: Chrome/Safari/Firefox + version
- Environment: development
- Client ID: dda0778d-9486-47f8-bd80-6f2512f9bcdb
- Product: card_switcher
- Domain: https://maddeningly-hypnological-nylah.ngrok-free.dev
```

### 2. Session Creation Response
```json
{
  "session_id": "paste-actual-session-id",
  "created_at": "timestamp"
}
```

### 3. SDK Configuration
```javascript
{
  sessionId: "...",
  clientId: "dda0778d-9486-47f8-bd80-6f2512f9bcdb",
  environment: "development",
  product: "card_switcher",
  entryPoint: "onboarding"
}
```

### 4. Console Errors
- Full console output (screenshot)
- Network tab showing failed requests
- Any error callbacks that fired

### 5. Reproduction Steps
1. Open application
2. Click "Open Knot SDK"
3. Observe error messages
4. [What happens vs what should happen]

## Quick Health Check Script

Add this to your browser console:

```javascript
// Knot SDK Health Check
console.log('🏥 KNOT SDK HEALTH CHECK');
console.log('========================');

// Check if SDK loaded
console.log('SDK Loaded:', typeof KnotapiJS !== 'undefined' ? '✅' : '❌');

// Check session
fetch('/api/session/create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    external_user_id: 'health_check',
    type: 'card_switcher',
    card_id: 'test_card'
  })
})
.then(r => r.json())
.then(d => console.log('Session Creation:', d.session_id ? '✅' : '❌', d))
.catch(e => console.log('Session Creation: ❌', e));

// Check environment variables
console.log('Client ID:', import.meta.env.VITE_KNOT_CLIENT_ID_DEV ? '✅ Set' : '❌ Missing');
console.log('Environment:', import.meta.env.MODE);

console.log('========================');
```

## Expected vs Actual Behavior

### Expected (Working):
1. Click "Open Knot SDK"
2. Session created successfully
3. Modal opens with merchant list
4. No errors in console (except maybe warnings)
5. Can interact with SDK normally

### Actual (Your Case):
1. ✅ Click "Open Knot SDK"
2. ❓ Session created? (check Events Log)
3. ❓ Modal opens? (does it appear?)
4. ❌ Multiple warnings/errors in console
5. ❓ Can interact? (does it work despite errors?)

## Next Steps

1. **Run the debugging steps above**
2. **Document what's working vs broken**
3. **Capture screenshots of**:
   - Browser console (all errors)
   - Network tab (any failed requests)
   - Events Log in your app
4. **Test in different browser** (Chrome vs Safari)
5. **Try incognito mode** (rules out extensions)

If SDK actually **works** despite the warnings:
- ✅ The warnings are non-critical
- 📧 Still report to Knot support for their awareness
- ✅ Your implementation is fine

If SDK **doesn't work**:
- 🚨 This is a blocker
- 📧 Contact Knot support immediately with debug info
- 🔍 Check Knot status page for known issues

## Contact Knot Support

If debugging doesn't resolve the issue:

**Email:** support@knotapi.com (check their docs for correct email)
**Dashboard:** [https://dashboard.knotapi.com](https://dashboard.knotapi.com)
**Subject:** "SDK Error: Sentry 429 + postMessage warnings"

Include all the debugging information from this document.

---

## Summary

**Your Code:** ✅ Looks correct
**Issue Location:** 🔴 Inside Knot SDK
**Sentry 429:** 🚨 Most concerning - indicates SDK internal errors
**Action:** Debug to determine if SDK actually works, then report to Knot

The errors you're seeing are **internal to the Knot SDK**, not your application. Your implementation follows best practices.

