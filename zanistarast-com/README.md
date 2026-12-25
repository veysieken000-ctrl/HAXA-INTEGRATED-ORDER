# zanistarast.com application skeleton

This directory is the separate public-media application boundary for roadmap item 28. It does not publish the repository's current .org working articles.

## Deployment and canonical addresses

The **[full Zanistarast.com application preview](https://zanistarast-com.fairladle4096.chatgpt.site)** is deployed with owner-only access, using the existing `zanistarast-com/` source tree: Home / Discover / Search / Library and ku/en/de/tr interfaces. The **[H01 review route inside this application](https://zanistarast-com.fairladle4096.chatgpt.site/#/review/H01-motion-visual-v01)** is separate from catalog admission. These are the main application addresses; the research source site and earlier standalone H01 player serve their own recorded purposes.

[deployment-registry.json](deployment-registry.json) is the canonical address record. [Deployment note 41](../docs/zanistarast-com/41-full-application-preview-deployment.md) records the source, full-package checks and successful native deployment. Actual browser/device acceptance remains unverified. The public source review flag stays off; the verified owner-private staging bundle enables it without activating production.

The planned `https://zanistarast.com` domain is not connected to this deployment. Environment staging / API null / production false and existing production-content, domain/API and production-PWA gates remain unchanged. Read-only inspection of the selected Render workspace listed five services and checked both static configurations; no deployment matched `feat/zanistarast-com` with the `zanistarast-com` root at this inspection. The existing `main` / repository-root Render deployment has a separate recorded role. No Render service was changed.

## Local run

Serve this directory with any static HTTP server. ES modules and the service worker require HTTP rather than opening index.html directly from disk.

Example:

```sh
python3 -m http.server 8080 --directory zanistarast-com
```

Then open localhost:8080.

## Smoke test

Requires Node.js:

```sh
node zanistarast-com/test.mjs
```

The fixture works are intentionally marked DEMO and are not publication records.

## Readiness boundary

The code-side implementation packages A-G and the final UI/i18n cleanup are complete. Production activation remains deliberately blocked on the external evidence recorded in `readiness-state.json`.

Until those dependencies exist, the application MUST NOT claim production readiness, domain activation readiness, or live-content readiness. In particular, real admitted production records, production account/index services, final media/accessibility review, HTTPS API/storage, deployed accessibility/performance evidence, restore/withdrawal drills, release smoke, deployment approval, and domain/DNS/TLS/CORS/PWA verification remain activation-time dependencies.

This keeps the static branch useful for development and CI without substituting demo fixtures or code-side checks for real production evidence.

## Current scope

- Home / Discover / Search
- canonical demo Work route
- responsive wide/narrow layout
- expandable reading and source/trust disclosure
- Like/Save UI boundary
- eligibility-first fixture selector
- PWA manifest and service-worker shell
- keyboard/accessibility baseline

Production content ingestion, authentication, persistence, media streaming and recommendation services are later implementation layers and must preserve the governance documents under docs/zanistarast-com/.

## Portability and media-storage boundary

Zanistarast.com MUST remain portable across hosting, storage and CDN providers. GitHub is the source-code and CI/development boundary, not the long-term origin for large production video/audio assets.

- Do not make published media depend on large binary files committed to this repository.
- Media records must reference provider-neutral URLs/identifiers and keep content metadata separate from storage implementation details.
- Player, catalog, search and governance logic must not depend on a single commercial storage/CDN vendor.
- A future migration to Zanistarast-owned/company-operated infrastructure, object storage, CDN or another provider must be possible by changing adapters/configuration and migrating assets, without rewriting public content records or the player.
- Keep canonical content identity, versions, rights/governance evidence, captions/transcripts and checksums exportable independently of the media host.
- Production backup/restore and bulk export/import are required before treating any storage provider as a durable production home.

This is a permanent architecture constraint: growth may justify company-owned infrastructure later, but ownership of the data model and easy transferability take precedence over any current hosting provider.

## Governed external contribution boundary

Zanistarast.com may later accept documentary, educational, scientific, historical, biographical, animation and other media proposals from people outside the core team, but submission is never publication.

- External contributors may submit a proposal or upload candidate media only into a quarantined, non-public intake area.
- Nothing becomes searchable, recommendable, playable on a public route, monetizable, or associated with a public creator/channel until the exact candidate version completes the same admission pipeline as first-party content.
- Admission is fail-closed. Required evidence includes provenance/identity, copyright or license rights, media/accessibility checks, advertising/sponsorship disclosure, cultural/visual review, Rasterast review and the final exact-version governance decision. Missing, expired or changed evidence keeps the candidate blocked.
- Review applies to the complete representation: video/audio, poster/thumbnail, title, description, captions, transcript, links, embedded promotion, clothing/visual material and later edits. A material edit creates a new version and requires re-review.
- External films, documentaries, cartoons or other copyrighted works are not copied or republished merely because they are valuable. They require documented permission/license or a lawful source/link/embedding basis before admission.
- Advertising, covert promotion, unsafe or governance-incompatible material cannot bypass admission through creator profiles, descriptions, links, thumbnails or sponsorships.
- Withdrawal and emergency unpublish remain available after admission; an admitted item can be suspended without deleting its audit/evidence history.

### Creator/channel and earnings rollout

Creator accounts, public channels and revenue sharing are deliberately **not part of the first rollout**. They add identity, moderation, copyright disputes, fraud/abuse, payment/tax/accounting, child-safety and ongoing enforcement obligations. The safer sequence is:

1. **Curated intake:** trusted staff can add content quickly through one governed intake form/import path.
2. **External proposals:** selected contributors can submit candidates, but only reviewers can admit them publicly.
3. **Verified contributors:** after the moderation and rights pipeline has real operational evidence, approved contributors may receive limited submission workspaces.
4. **Channels/earnings:** only after production identity, moderation, rights/dispute, accounting/payment and abuse controls exist and have been tested. Revenue eligibility must be separate from content admission.

This boundary is designed to enrich the catalogue without turning an upload button into a publication bypass. It also preserves the option to add creator channels later without rewriting the core content/admission model.

## Two-layer Zanistarast model

This project preserves a paired, hierarchical model rather than collapsing the scientific and public systems into one layer.

- **.org / upper-spiritual system:** Hüküm → Duygu → Akıl → Ahlak.
- **.com / material-manifest system:** Ruh → Zihin → Zekâ → Biyoloji → Fizik.
- The terms across the two systems can correspond without being identical. In particular, Hüküm/Ruh and Ahlak/Fizik must not be flattened into synonyms: they belong to different planes and roles.
- The relationship is upper/lower and command/execution, while both remain parts of one Zanistarast synthesis; hierarchy does not mean that the lower layer is disposable or a different essence.
- .org establishes the scientific/meaning boundary; .com processes, produces and makes that boundary visible through media, interaction and diverse human representation.
- First-party Zanistarast production is the system's own productive biology. Governed external media is nutritional input: it may enrich growth after admission, but it does not replace or command the core production system.
- .com should express human and cultural diversity rather than mechanically reproducing the singular scientific presentation of .org. Diversity of language, people, geography and appropriate cultural representation belongs to the public manifestation layer while the governing core remains traceable.

This model is an architectural invariant for Mira-facing implementation decisions: future features must identify which layer they belong to and must not bypass the upper governance/admission relationship.

### Human feedback as governed nutritional input

External contribution includes not only media but also human questions, requests, criticism, observations and proposals. These inputs are treated as **nutritional material**, not as automatically accepted knowledge, scientific findings or governance decisions.

- The system needs a digestion boundary between intake and production: raw input is preserved with provenance, screened, classified and transformed before it can influence a public surface or research workflow.
- Useful input may become a .com product/feature proposal, a .com content candidate, or an .org research candidate. Classification alone grants none of these publication or scientific status.
- A promising .org research candidate is only research material. It must pass the independent scientific method, sourcing/evidence and publication workflow before it can contribute to a paper or the Yek/Matbaa track.
- Rejected, unsafe, manipulative, covertly promotional or unverifiable input cannot bypass the intake boundary merely because it came from a user or contributor.
- The feedback loop is intentionally open to learning: people may reveal needs, questions and possibilities the current system did not anticipate, while the Zanistarast core retains responsibility for how those inputs are processed.

Future intake UX should therefore distinguish **idea/question/observation submissions** from **media/content submissions**. Neither path publishes directly; both enter governed candidate workflows with auditable provenance and decisions.

## Rasterast production standard

The additive [2026-12-24 documentary and video production standard](../docs/zanistarast-com/34-rasterast-documentary-production-standard.md) applies Rasterast's five functions across research, scripting, cultural/costume continuity, pre-production samples, image/sound/editing, subtitles, source bands and exact-version final review. It supplements items 16, 29 and 32; it does not approve the existing pilot or replace required evidence and publication decisions.

## Start every .com working session here

Read [AGENTS.md](AGENTS.md), [standard 34](../docs/zanistarast-com/34-rasterast-documentary-production-standard.md), [decision 35](../docs/zanistarast-com/35-article-format-and-modern-visual-direction.md) and [approved visual style 36](../docs/zanistarast-com/36-approved-newroza-kawa-visual-style.md). Each article needs its own reviewed format/visual plan before production. Contemporary Newroza Kawa design and authorized private presenter references follow those instructions; private portraits and identifying profile details stay outside the public repository.

## Makale külliyatı ve medya serileri

[37 — Makale külliyatı, medya serileri ve kavramların yeniden kullanımı](../docs/zanistarast-com/37-corpus-media-series-and-concept-reuse.md), mevcut 75 ve gelecekte eklenecek makaleler için kesin kaynak sürümüne bağlı, önce formatı belirleyen planlama düzenidir. Gerekçeli bölümleme, esnek 12/21 dakika hedefleri, temel kavramın kaynak anlatımına bağlı yeniden kullanım ve gerçek yayın bağlantıları bu kararda tanımlanır. Kapsam sayısı doğrulanmış envanter eşleşmesi değildir; plan veya aşama işareti bütün eserin üretildiği, incelendiği veya yayımlandığı anlamına gelmez.

## Public narrative focus

[Decision 38](../docs/zanistarast-com/38-main-question-and-public-narrative.md) requires a source-reviewed audience brief and topic-specific text/scenario for each article or meaningful episode. Start with its main human question and actual contribution; compare existing approaches fairly. The [working template](series/NARRATIVE-BRIEF-TEMPLATE.md) is a checklist, not a finished script.

## Current production handoff

Start with [START-HERE.md](START-HERE.md). The active H01 public-language text and chapter-by-chapter scenario are in [productions/H01/tr-v01/](productions/H01/tr-v01/README.md); this is a source-bound script draft, not produced media.
