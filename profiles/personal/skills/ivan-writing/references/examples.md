# Writing Examples

These examples are constructed, not corpus samples, except the spoken example, which comes from a script Ivan revised. Each after-text keeps the claims needed for the stated task.

## Technical / Product

**Before:**
> "The service receives webhook events and validates each payload against the order schema. It stores valid events and returns HTTP 400 for invalid payloads. The operations team owns the service."

**After (technical register):**
> "The service receives webhook events, validates each payload against the order schema, stores valid events, and returns HTTP 400 for invalid payloads. The operations team owns it."

**Preserved:** Webhook receipt, order-schema validation, storage of valid events, HTTP 400 for invalid payloads, and operations-team ownership.

## Write simply

**Before:**
> "The service leverages a robust retry mechanism in order to facilitate resilience. With respect to failed deliveries, up to three retries are performed with exponential backoff, provided the downstream endpoint returns HTTP 503."

**After:**
> "When the downstream endpoint returns HTTP 503, the service retries a failed delivery up to three times with exponential backoff."

**Preserved:** The HTTP 503 condition, the limit of three retries, and exponential backoff. The first sentence said nothing once restated in plain words, so it is cut. "Exponential backoff" and "HTTP 503" are terms the reader needs and stay. The sentence stays long because the condition belongs to the claim.

## Professional / Role Application

**Before:**
> "I led a four-person team that built and operated an event-ingestion pipeline. At 50,000 requests per second, p99 latency rose to 2 seconds. I changed the partition strategy, and p99 latency fell to 200 ms."

**After (professional register):**
> "I led a four-person team that built and operated an event-ingestion pipeline. At 50,000 requests per second, p99 latency rose to 2 seconds. I changed the partition strategy, and p99 latency fell to 200 ms."

**Preserved:** Leadership of a four-person team, team ownership of building and operating the pipeline, the 50,000 requests-per-second load, the p99 change from 2 seconds to 200 ms, and personal ownership of the partition-strategy change.

## Spoken / Presentation Script

**Before (choppy when spoken):**
> "Online, you start with a question. You choose GDV Likelihood. You draw the area, set the years, and review the defaults. The platform prepares the imagery, runs the analysis and checks the outputs."

**After (spoken register, Ivan's revision):**
> "Online, you start from the question you actually have, like where it makes sense for you to study groundwater-dependent vegetation. You choose GDV Likelihood, the area and the years, and that's all. The platform prepares the imagery, runs the analysis and checks the outputs. You don't need to keep your device on or watch the job while it runs."

**Changed:** The first sentence gives an example of the question a user starts from. The choices join into one sentence, and "that's all" says how little the user has to do. The last sentence says what the platform's work spares the user. Ivan supplied the example question and the last sentence; a rewrite adds only facts the source supports.

## Casual / Informal

**Before:**
> "I think event sourcing improves auditability, but I am not convinced it is worth the extra operational complexity for this service."

**After (casual):**
> "I think event sourcing improves auditability. I'm not convinced it's worth the extra operational complexity for this service."

**Preserved:** The view that event sourcing improves auditability and the uncertainty about whether it is worth the extra operational complexity for this service.

## Reader-management and rejected alternatives

**Before:**
> "As you'll see, this is a comprehensive ingestion pipeline. I considered Kafka, Kinesis, and a homegrown HTTP fan-in. I didn't use Kinesis because we had no account for it. Rest assured the team owns operations."

**After (technical register):**
> "The team owns operations for the ingestion pipeline."

**Preserved:** The team owns operations for the ingestion pipeline. The praise, the discarded-menu narration, and the reassurance are dropped for a reader who is not choosing among those alternatives. If this were an ADR, keep the comparison and the reason Kinesis was rejected.

## Definition and evaluation

**Before:**
> "The service uses sensor readings to calculate a screening result. We have not assessed whether the result is accurate."

**After (definition requested):**
> "The service uses sensor readings to calculate a screening result."

**After (accuracy assessment requested):**
> "The service uses sensor readings to calculate a screening result. Its accuracy has not been assessed."

The definition ends after the supported mechanism. The missing assessment matters when accuracy is the question.

## Saved object and downstream eligibility

**Source facts:** The validation service checked the saved report version `R7`; its schema and completeness checks passed. Publication eligibility requires both owner approval and an enabled catalog, but those conditions have not been checked. They are necessary conditions, not a guarantee of publication eligibility.

**Dense draft:**
> "R7 validates and is publication-ready with approval and catalog enabled."

**After:**
> "The validation service checked saved report version `R7`. Its schema and completeness checks passed. Publication eligibility requires owner approval and an enabled catalog; neither condition has been checked."

**Preserved:** The added words identify the service as the actor, the saved report version as the object, and the checks that passed. They separate those results from the unverified conditions required for publication eligibility, without treating those conditions as sufficient.

## Conditional proposal

**Before:**
> "If the operator approves, we may add a retry to the service."

**After (technical register):**
> "With operator approval, we may add a service retry."

**Preserved:** The approval condition and the proposal's tentative commitment.

## Architecture trade-off

**Before:**
> "The API accepts requests and the worker processes them. A queue holds requests until a worker is available. Operators must monitor the queue and maintain the worker. We expect the queue to absorb short bursts, but have not measured its capacity."

**After (architecture note):**
> "The API accepts requests, and a queue holds them until a worker is available to process them. Operators must monitor the queue and maintain the worker. We expect the queue to absorb short bursts, but we have not measured its capacity."

**Preserved:** Responsibilities, operating work, our expectation of burst handling, and that we have not measured the queue's capacity.
