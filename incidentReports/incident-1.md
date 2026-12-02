# Incident: 2026-12-02 12-08-33

## Summary

Between the minutes of 12:08 and 12:11 on 12/2/2026, 21 orders of pizza by our users failed due to an outage for an upstream dependency of JWT Pizza, Pizza Factory. During this outage, no pizza orders were able to be placed by users.  The on call engineer was able to detect that an error was occurring, and was able to replicate the problem before quickly solving the issue. This high priority incident affected all users ordering pizza during those times.


## Detection

This incident was detected when the engineer noticed some abnormality when checking the monitoring dashboard, and shortly thereafter, an automated alert fired for higher than usual server errors (over 0.01%). The on call engineer was able to quickly start trying to diagnose and fix the problem around 30 seconds after the upstream outage started. One possible way to cut down on response time in the future is to have the dashboard update more frequently than once every 30 seconds in order to provide a more real-time response. 

## Impact

For approximately 2 minutes and 53 seconds between 12:08:33 and 12:11:26 on 12/2/2026, our users were unable to order pizza due to our backend dependency.

This incident affected 4 customers which was 100% of all active users at the time, who experienced the inability to submit orders to JWT Pizza. There were no support cases raised, the issue was resolved before any of our users filed formal cases.

## Timeline

All times are in UTC:

- 19:03:06 - The on call engineer noticed an abnormality in http 200 response codes and a large uptick in failed auth attempts, and began to closely monitor the monitoring dashboard.
- 19:08:33 - First user request for pizza ordering failed
- 19:08:55 - The on call engineer noticed an uptick in total errors per minute and began investigation.
- 19:09:10 - An alert was triggered from our monitoring software for the sustained elevated number of server errors per minute.
- 19:09:45 - The on call engineer manually logged in and went through the process of ordering a pizza. They noticed the pizza order failed,
- 19:11:03 - The engineer followed the instructions in the http response from the upstream pizza factory dependency to resolve the issue.
- 19:11:26 - The last error occurred, and pizza ordering started working again.

## Response

The on call engineer noticed something was wrong due to the dashboard and began responding immediately to the issue.

## Root cause

The root cause was an intentional blocking rule for JWT Pizza set by the upstream JWT Pizza Factory service. This lead to all of the pizza orders that JWT Pizza made to the upstream service to fail until the block rule was lifted by JWT Pizza Factory.

## Resolution

The service was restored by manually navigating to the unlocking URL provided by JWT Pizza Factory and instructing JWT Pizza Factory to remove the block rule for JWT Pizza. After the unblocking instruction was sent, the engineer closely monitored the dashboard until the traffic went back to normal.

## Prevention

This incident is the first instance of any problem that has been observed from JWT Pizza Factory.

## Action items

In the future, this error could be prevented by not using such an unreliable service such as JWT Pizza Factory and instead making pizzas within the JWT Pizza application itself.
Another method of preventing a similar incident in the future is to have multiple different JWT Pizza Factory instances, so that when a single one is unavailable, then real user traffic is unaffected.
