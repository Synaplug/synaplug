# 0000: Title of the proposal

| Field          | Value                                              |
| -------------- | -------------------------------------------------- |
| Number         | 0000 (assigned by a maintainer)                    |
| Status         | Draft                                              |
| Authors        | GitHub handles of the authors                      |
| Discussion     | Link to the issue or pull request                  |
| Compatibility  | Compatible / Breaking                              |
| Target version | Protocol API version, for example `1.2.0`          |
| Implementation | Link to the implementation pull request, once open |

## Summary

One paragraph: what changes, and for whom (hosts, connectors, or both).

## Motivation

The problem this proposal solves. What a host or a connector cannot do today, or does badly.
Include a concrete case.

## Specification

The exact change, precise enough to implement and review line by line:

- the methods, notifications, manifest fields or feed fields affected;
- for each field: its name, its type, whether it is optional, its limits, and its meaning;
- the change to the zod schemas of `packages/protocol/src`, as a diff when possible;
- the behavior a host and a connector must follow, including when the field is absent;
- the errors returned, with their codes.

## Compatibility

How the change behaves with peers that predate it, in both directions:

- a peer of the new version talking to an older peer;
- an older peer talking to a peer of the new version;
- a manifest or a feed that uses the change, read by an older host.

Explain why the change is compatible (an optional field, or a new method) or why it is breaking.
State the version bump it requires.

## Security considerations

What the change exposes: data a connector can read, actions it can take, limits it can exceed,
and how the host keeps control. Write `None` only after you have checked.

## Alternatives

The other designs considered, and why this one is preferred. Include "do nothing".

## Unresolved questions

The points that remain open, to settle before the proposal is accepted.

## Decision

Filled in by the maintainers: the decision, its date, and its reasons.
