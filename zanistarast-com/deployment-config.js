// Pre-domain deployment configuration.
// Replace only with the verified HTTPS endpoint issued by the deployment provider.
globalThis.ZANISTARAST_ENV="staging";
globalThis.ZANISTARAST_API_BASE=null;

// Set only after the .org discovery feed is deployed and verified over HTTPS.
globalThis.ZANISTARAST_ORG_DISCOVERY_BASE=null;

// Optional ISO alpha-2 country hint for regional UI visibility only; never identity or language inference.
globalThis.ZANISTARAST_COUNTRY=null;

// Author-review UI only. Enable solely in a separately verified owner-private staging build.
// This flag is not authentication and never activates production or content admission.
globalThis.ZANISTARAST_ENABLE_H01_REVIEW=false;
globalThis.ZANISTARAST_H01_REVIEW_ASSET_BASE="./review-assets/H01/";
