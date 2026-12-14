# Jobs HTTP captures

SDK tests replay three local HTTP responses to check how applications handle a search that doesn’t complete normally.

- The cancellation and queue expiry captures come from December 8, 2026 (UTC). One search received an explicit cancellation. The other reached its deadline in the queue.
- The unconfirmed submission capture preserves the request and HTTP 503 response. The test checks that callers can recover the search ID. The metadata omits the private revision, service internals, and local endpoint.

These captures don’t show whether the service accepted a charge or ran a source or model successfully. The SHA-256 digests cover the files in this directory. The original records remain private.

| File | SHA-256 |
| --- | --- |
| cancelled-public-response.json | e25999024a68b33f3d0bccf6ecc8e662f886f48bf3e3e05e2d5f108fadaabaed |
| expired-queue-public-response.json | 3af38d9dfe185d362e2cf7fdfccf9e5f0692f364e931908a42de0cc62572b3dc |
| unconfirmed-submission-public-response.json | 104b770a0734b9cec4dd094ff243f7e841cdd17017febfd3030288130a12d5b5 |
