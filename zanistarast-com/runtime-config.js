export const ENV=Object.freeze({LOCAL:"local",STAGING:"staging",PRODUCTION:"production"});
export function runtimeConfig(source=globalThis){
 const env=source?.ZANISTARAST_ENV??ENV.LOCAL;
 const apiBase=source?.ZANISTARAST_API_BASE??null;
 const orgDiscoveryBase=source?.ZANISTARAST_ORG_DISCOVERY_BASE??null;
 const country=String(source?.ZANISTARAST_COUNTRY??"").trim().toUpperCase()||null;
 const enableH01Review=env===ENV.STAGING&&source?.ZANISTARAST_ENABLE_H01_REVIEW===true;
 const enableH02Review=env===ENV.STAGING&&source?.ZANISTARAST_ENABLE_H02_REVIEW===true;
 const h02ReviewAssetBase=source?.ZANISTARAST_H02_REVIEW_ASSET_BASE??"./review-assets/H02/";
 const h01ReviewAssetBase=source?.ZANISTARAST_H01_REVIEW_ASSET_BASE??"./review-assets/H01/";
 if(env===ENV.PRODUCTION&&(!apiBase||!String(apiBase).startsWith("https://")))throw new Error("Production requires HTTPS API base");
 if(orgDiscoveryBase&&!String(orgDiscoveryBase).startsWith("https://"))throw new Error("Org discovery base requires HTTPS");
 if(country&&!/^[A-Z]{2}$/.test(country))throw new Error("Country hint must be ISO alpha-2");
 return Object.freeze({env,apiBase,orgDiscoveryBase,country,production:env===ENV.PRODUCTION,enableH01Review,h01ReviewAssetBase,enableH02Review,h02ReviewAssetBase});
}
export const PUBLIC_CONFIG_KEYS=Object.freeze(["ZANISTARAST_ENV","ZANISTARAST_API_BASE","ZANISTARAST_ORG_DISCOVERY_BASE","ZANISTARAST_COUNTRY","ZANISTARAST_ENABLE_H01_REVIEW","ZANISTARAST_H01_REVIEW_ASSET_BASE","ZANISTARAST_ENABLE_H02_REVIEW","ZANISTARAST_H02_REVIEW_ASSET_BASE"]);
