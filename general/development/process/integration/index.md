---
title: Merge review
description: All the information related to the merge review process during Moodle development.
tags:
  - Processes
  - Core development
  - Integration
  - Merge review
sidebar_position: 4
---

## Purpose {/* #purpose */}

The purpose of the merge review is to:

- Ensure consistent quality across the codebase
- Take into consideration the holistic view of moodle, looking at the impact beyond where the original developer was focused
- Provide guidance and feedback to developers, helping them learn and improve
- Consider **other perspectives** of other users perhaps not considered by original developers e.g.
  - Teachers
  - Students
  - Administrators
  - The Moodle mobile app
  - Third-party developers

## Integration Principles {/* #integration-principles */}

These principles apply to every merge review, whether it is performed by a merge reviewer or an integrator.

Integration (non-technical but philosophical) principles (4-5 words determining if something has to be integrated/backported or no):

1. **safety**: if something does not look safe, stable, it won't land. Be conservative.
2. **security**: all security issues, if not breaking principle (1) will be integrated/backported to all security-supported versions.
3. **community**: Anything not useful for the community (or against it) won't be integrated/backported. We can measure the community as 10%HQ, 10%Partners, 10%Core developers, 20%Admins, 20%Teachers, 30%Students - not exact science, just one approximation, you know). Question yourself how the change will affect those groups and ensure positives are bigger always (only affected groups count). All community issues, if not breaking principles (1) and (2) will be integrated.
4. **typology**: bug fixes will be always integrated/backported to all the supported branches if none of the principles (1), (2) and (3) are violated. Also, partially-unsupported branches can receive some if they are important enough. Improvements and new features go, exclusively, to main only, that's the main reason for short release periods. We *MUST* not make exceptions to this.
5. **priority**: issues will be "ordered down" by priority down (where priority is a [mix of various factors](https://moodle.atlassian.net/issues/?filter=14000), dynamic). And will be integrated in that order. If something has to be delayed, better if it is low priority. Once again, nothing here can break any of the previous principles.
6. **tests**: unit tests and acceptance tests will backported as much as possible without breaking (1) and (2). New features required to implement tests will be backported if the API is 100% backwards compatible.

If all the principles are fulfilled, the answer for "should I integrate this?" is, "yes, please!" (apart from technical findings, of course, that can lead to the issue being not integrated/reopened at last, these principles are 100% philosophical)

## Roles in merge review {/* #component-lead-review-process */}

Merge review is the final code review before a change is pushed to the integration branch. It is performed by:

- **Merge reviewers**, who carry out the review. When a merge reviewer accepts an issue, it moves to `Waiting for push`.
- **Integrators**, who carry out the review and can also push the change to the integration branch themselves.

Both follow the same principles, process and workflow described on this page.

## Merge review workflow {/* #merge-review-workflow */}

| Status | Meaning |
| --- | --- |
| `Waiting for merge review` | The issue has been submitted and is queued for review |
| `Merge review in progress` | A merge reviewer or integrator is reviewing the issue |
| `Waiting for feedback` | The assignee needs to answer questions or make changes |
| `Waiting for push` | The issue has been accepted by a merge reviewer and is waiting for an integrator to push it |

1. The assignee (or a user with permission) selects **Submit for merge review** from `Open`, `Reopened`, `Development in progress`, `Waiting for peer review` or `Peer review in progress`.
2. A merge reviewer or integrator selects **Start review**. **Stop review** returns the issue to the queue.
3. The reviewer ends the review with one of:
    - **Accept issue**: moves the issue to `Waiting for push`
    - **Mark as integrated** (integrators only): pushes the change straight to the integration branch
    - **Provide feedback**: moves the issue to `Waiting for feedback`
    - **Fail review**: moves the issue to `Reopened`
4. From `Waiting for feedback`, the assignee selects **Feedback provided** to return the issue to `Merge review in progress`.
5. From `Waiting for push`, an integrator pushes the change. Security issues use **Mark as security merged**, which moves them to `Waiting for security testing`.

Issues waiting for merge review can also be closed or triaged directly. **Reopen issue** is limited to the assignee, merge reviewers and integrators.

## Merge review process {/* #integration-review-process */}

1. Check the results of the automated pre-checks run on the continuous integration server.
2. Final code review, much like the peer review, except that this is the final check. To include
   1. Takes place in-situ (integrated) to examine the impact to other integrated issues
   2. Checking against the coding guidelines - syntax/whitespace
   3. Moodleisms - using the built-in API functions where appropriate
   4. Cross-DB compatibility
   5. Security
3. Check purpose - the patch needs to fix the issue reported.
4. Verify target branches are appropriated. They must match 100% the rules defined for [backporting issues](../../policies/backporting.md).
5. Ensure backwards compatibility is maintained. As a starting point backwards compatibility must always be maintained. Where backwards
compatibility is affected it should be:
   1. Well discussed with evidence of justification
   2. Documented and communicated to the community
   3. Changes which may alter existing grades must follow the [gradebook calculation changes](../gradebook-calculation-changes.md) process
6. Ensure backwards compatibility with the Moodle mobile app. Especially in areas where the Moodle app uses pre-rendered content from
the site (like Quiz or Lesson)
7. Verify that components are correct and check the right people have been involved (e.g. component maintainers)
8. For fundamental changes, check that a thread has been started in an appropriate forum, and other Moodlers, given enough time to
comment.
9. Tests - must be written to guide tester to verify the fix is working.
   1. Manual tests should adhere to the [testing guidelines](../testing/guide.md)
   2. Unit test - very much preferred if applicable
   3. Behat tests - preferred if relevant
   4. at end of Wednesday, integrators ensure testing is going to complete as expected. else take other actions (speak to test manager)
10. Performance - we have to look at maintaining optimum code here, as far as simple patches that can affect performance. (simple
optimisations)
11. Scalability - if main only - we're looking far future, stable branches may not be lucky to get such improvements.
12. git authorship is correct vs committer + credits due are mentioned + email addresses
13. Documentation / PHP Doc / readability
14. [Tracker issue labels](../../tracker/labels.md) which might need adding. Particularly:
    1. `docs_required` / `dev_docs_required` / `release_notes`: About which type of documentation is required for the issue.
    2. `ui_change` / `api_change`: About the implications of the change.
    3. `unit_test_required` / `acceptance_test_required` / `qa_test_required`: About the need to cover the issue with some test.
    4. `affects_mobileapp` / `affects_workplace` / `affects_moodlecloud`: About issues that may affect other Moodle products and services
15. [Tracker issue versions](https://docs.moodle.org/dev/Tracker_issue_versions) review. Particularly:
    1. Fixed Version after integration - is the versions that the issue is patched for. (A rule here: ["or stables or main"](https://docs.moodle.org/dev/Tracker_issue_versions#Some_general_and_simple_rules)).
    2. Remove any `Must fix for X.Y` version once the issue is integrated.
16. Whenever any of the points above or any other detail require extra information or action to be done by the assignee, and the merge reviewer
considers that they can be fixed without needing to discard/reopen, the issue will be sent to `Waiting for feedback` with all the details to
complete. Once everything has been fulfilled, always within a reasonable amount of time (still to decide), the issue will be returned to
merge review by the assignee using **Feedback provided**.
17. When all points are addressed, select **Accept issue** (merge reviewers), or push the change directly using **Mark as integrated** (integrators).
18. When pushing, the integrator assigns the tester.
    1. Don't forget to update the weight in the testers sheet

## Schedule {/* #schedule */}

### In normal periods {/* #in-normal-periods */}

Merge reviews can take place at any time. Integrators push accepted changes to the integration branch and run testing on the following schedule: (links here should convert the times into your local timezone)

All the flow of issues to current integration is automatically controlled by the [Manage queues on normal job](https://ci.moodle.org/view/Tracker/job/TR%20-%20Manage%20queues%20on%20normal/) that keeps the current queue fed with issues waiting for merge review, moves important ones and prioritises long awaiting issues. Issues are picked in strict integration order.

- Monday to Thursday until [12:00 (UTC+8)](http://time.unitarium.com/utc/4): Integration and [Testing](../testing/integrated-issues.md#the-testing-process) happen. Note that 24h before the cutoff it's possible to pick issues out of order towards queues reduction.
- Thursday after 12:00 (UTC+8): Integrators duties during this time are to monitor, facilitate and 'problem solve' the testing process.
- Friday: Testing should be completed before (the sooner the better) 12:00 (UTC+8) at which time remaining testing failures will be reverted/rewritten and reopened. The release process follows.
- Friday after [12:00 (UTC+8)](http://time.unitarium.com/utc/4): Should be kept free from integration. Integration systems are maintained during this time.

Note that under the strict schedule above, it is specially important **to be as responsive as possible**, both when the issue is being integrated and when [testing](../testing/integrated-issues.md#expectation-from-tester). Any significant delay by any of the actors involved will result in the issue being moved out from current integration.

### During continuous integration/Freeze/QA period {/* #during-continuous-integrationfreezeqa-period */}

During the continuous integration period (last 7 weeks before release) integrators are continuously focused on producing regular builds of main to facilitate QA and fast fixes to issues identified.

Throughout:

- Issues are picked on a one by one basis, prioritising [QA blockers](../testing/qa.md#resetting-tests) and main regressions (MUST FIX) issues.
- After freeze (usually 5 weeks before release) any non bug fix issues are given the `integration_held` label and are explicitly not picked for integration. Still, anybody is able to add a reasoned `unhold_requested` label to those issues in order to get them unblocked by the development managers. Note this does not guarantee the issue to land before release, but just gives it a chance to be integrated like any other issue.
- Also, coming together with freeze, all the flow of issues to current integration is automatically controlled by the [Manage queues on continuous](https://ci.moodle.org/view/Tracker/job/TR%20-%20Manage%20queues%20on%20continuous/) job that keeps the current queue fed with issues waiting for merge review, moves important ones, holds new features and other niceties. Issues are picked in strict integration order.
- Our goal is to achieve 'release-ability' throughout, so we stop integrating to ensure a release happens

So, basically, once under **the whole continuous integration period**, we do organise work as follows:

- Continuous officially begins. Everybody is on integration. Until end of on-sync period.
- Monday: Integration and [testing](../testing/integrated-issues.md#differences-in-test-process-during-continuous-integration-periods) happens.
- Tuesday: Integration happens until [12:00 (UTC+8)](http://time.unitarium.com/utc/4), afterwards we try to [achieve 100% 'Test Passed'](../testing/integrated-issues.md#differences-in-test-process-during-continuous-integration-periods) and stop integrating any untested changes until a main release is produced.
- Wednesday: [Assuming a main release has been rolled] Integration and testing continues
- Thursday: Integration and testing continues
- Friday: Integration happens until [12:00 (UTC+8)](http://time.unitarium.com/utc/4), afterwards we try to achieve 100% 'Test Passed' and stop integrating any untested changes until a main release is produced. Note that 24h before the cutoff it's possible to pick issues out of order towards queues reduction.

:::note
Along this period we always release as many stable weeklies, both supported (always) and security only (when there are changes), as main rolls (on-demand, beta, rc) happen (see [MDLSITE-3470](https://moodle.atlassian.net/browse/MDLSITE-3470)). Note that those tags are not simply tags but they come with some important implications, aiming to stability, safety and clarity. Integrators will try to remain loyal to them, be warned:
:::

- **Once beta is released**, new features or improvements "unrelated" with the release will be really harder to be accepted. A +4 from developer managers (normally +3 is enough) will be needed to proceed with the issue. Integrators vote will be, always, -1.
- **Once rc are released**, new features or improvements "unrelated" with the release are forbidden. No unhold voting, no managers. Simply forbidden.
- **Last week before the release**, only "related" issues to the major release will be picked for integration. Everything else will be kept out and given the "`integration_held`" label until after the release or the on-sync period. No distractions.

:::info[More information about the last week before the release]

- Issues related to the major release are:
  - Follow-up issues required/planned for the release (especially must-fix and `mdlqa` issues)
  - A direct regression caused by a bug fix from a recent release
  - Security issues
- Normally, the minor release date of the currently supported Moodle versions coincides with the major release date. While we'd like to integrate as many bug fixes as possible for the minor releases, bug fixes that are deemed unrelated to the major release will be kept out of the integration queue during the last week before the release. These bug fixes will be processed for the next minor release instead.

:::

### On-sync period {/* #on-sync-period */}

Immediately after a major release and for a short period (right now, 2 weeks, matching 1st HQ sprint duration), integrators work under the named on-sync period.

At all effects, it's a normal period (see above), and weeklies are produced for supported stable branches and also for main. But with one important rule/goal:

- We must keep the latest stable branch and main 100% on-sync, specifically about versions and upgrade steps. Some well-known exceptions to this are: *backup.class.php*, *config.php* (*$release*, *$branch*, *$maturity* and comments only, never *$version*!), *install/lang/xx files* (the new stable branch for install lang files is created 2w after the release).

This simple, but important constraint, is there to facilitate the integration of impeding bugs, needing urgent resolution, and by keeping them the same, we guarantee that any stable or main fix will apply without problems to both branches. Of course, in order to achieve the rule, these must be also observed along the period:

- We continuously perform diffs between the latest stable and main, controlling that we are on-sync. Any non-authorised difference is cleaned (rewritten). Whenever a latest stable branch is missing in the issue (it's optional over the period), we automatically cherry pick the changes straight from main.
- Both improvements and new features (and, in general, everything leading to divergence) are held until the on-sync period ends.

Last, but not less important, a second goal for this on-sync period is:

- The **environmental requirements for next major version** [must be agreed and resolved so they can land to main](./release#2-weeks-after) early in the process, remaining defined and stable over the next, 6 months of, development cycle.
As part of the standard [Moodle release process](./release), at the beginning of the on-sync period, we "unhold" all bugs that were held during the last week before the release because they were unrelated to the release. At the end of the onsync period we "unhold" all new features that were submitted after the code freeze for the the release.

## Fixing issues identified during merge review / testing {/* #fixing-issues-identified-during-integration-review-testing */}

When a branch has been merged by an integrator, it is important that you do not modify the existing history of your branch (e.g. by amending or squashing your commits) and instead add new commits on top. If you modify the history of your branch, it makes it extremely difficult for the integrator to merge your changes (and see the differences).

As a general rule, this means that if your issue has entered the `Merge review in progress` status of the development process, please only add new commits on top of your existing commits. There are circumstances when your issue will be in `Merge review in progress` but not merged (and thus possible to squash changes) but if in any doubt, please add new commits and ask the merge reviewer or integrator to squash your changes for you.

## Commit squashing {/* #commit-squashing */}

Merge reviewers and integrators will sometimes recommend squashing commits when things do not look natural (and may offer to do this for you), especially when there are "fix-commits" in the history happening before integration. You will not be forced to squash your changes because our policy is: *"If you want your history of commits to look like bad, it's your history."*.

:::tip

You should pay close attention to [Git_commits](../../policies/codingstyle/index.md#git-commits) and intend to *"Tell a perfect, cleaned up version of the history. As if the code was written perfectly first time."*.

:::

## Merge review tooling {/* #integration-tooling */}

Typically during the merge review process no additional tooling is required, however the [`moodle-userscripts`](https://github.com/HuongNV13/moodle-userscripts) TamperMonkey scripts are a great way of generating the commands typically used during final code review.

:::danger[Considerations for your code review repository]

When reviewing code for the final review, it is important to do so in a separate checkout which you do not use for other development. This helps ensure that unrelated branches and changes are not pushed by mistake.

- Before starting a review, ensure you have fetched the latest data from the Git remote
- It is advisable to remove all unrelated branches to prevent inadvertent branch pushing

:::

### Useful configuration {/* #useful-configuration */}

The following configuration can be applied in your global git configuration:

```console title="~/.gitconfig"
[alias]
  # Display the name of the current branch.
  current-branch = rev-parse --abbrev-ref HEAD

  # Get a list of all other branches.
  other-branches = !git branch | grep -v " `git current-branch`$"

  # Remove all branches other than the one currently checked out.
  remove-other-branches = !git branch -D `git other-branches`

  # Fetch from the Moodle Remote and then reset the current branch.
  integration-reset = !git fetch origin && git reset --hard origin/`git current-branch`

  # Diff the current branch against the remote version of this branch, fetching first.
  integration-diff    = !git fetch origin && git show --stat=500,300 -p origin/`git current-branch`...`git current-branch`

  # Diff the current branch, ignoring whitespace, against the remote version of this branch, fetching first.
  integration-wdiff   = !git fetch origin && git show --color-words --stat=500,300 -p origin/`git current-branch`...`git current-branch`
```

The following configuration should only be applied to the git configuration used for your final reviews.

```console title="[path/to/repository/].git/config"
[alias]
  # This is a more aggressive form of the standard integration-reset.
  # It should *only* be applied to your final review policy.
  # It will remove all branches other than the currently checked out branch.
  # DO NOT use this config on a repository you care about.
  integration-reset   = !git fetch origin && git reset --hard origin/`git current-branch` && git remove-other-branches
```

The following are useful bash/zsh aliases which you may also find useful:

```console title="~/.bashrc"
# Alias the `id` command to perform a diff on the current branch.
alias id='git integration-diff'

# Alias the `ir` command to perform a reset for the current branch only.
alias ir='git integration-reset'

# Alias the `irm` command to check out the `main` branch and the remove all other branches.
alias irm='git checkout main; git integration-reset'
```

### Typical workflow {/* #typical-workflow */}

1. Reset your code review checkout:

    ```sh
    irm
    ```

2. Check the Test results in:

    - GitHub Actions
    - TOBIC
    - CIBot

3. For each branch under review:

    1. Copy the branch details using the "Merge command" button
    2. Paste it into the console for your code review checkout
    3. Resolve any merge conflicts and commit the merge
    4. Run the integration diff command:

        ```sh
        id
        ```

    5. Check the output for any problems

4. Use the "Push command" button to copy a `git push` command into your paste buffer
5. Paste it into your console, and review before pushing the code.
