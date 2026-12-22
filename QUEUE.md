# Research queue

`job.py` reads and changes this file. A job is ready when its Status is Open and everything under Needs is Done. Jobs are taken from the top.
Status is one of: Open, Taken, Done, or Stuck with a reason. No findings in this file, because every thread sees it.

## 01: Were these five tasks rightly closed? M148, M151, M152, M156, M157
Read by the Mediator: 22 Dec 2026, 23:15
| Job | Status | Needs |
|---|---|---|
| 01-checker | Done | - |

## 02: Were these five tasks rightly closed? M150, M158, M160, M168, M159
Read by the Mediator: 23 Dec 2026, 02:05
| Job | Status | Needs |
|---|---|---|
| 02-checker | Done | - |

## 03: Does M183 do what it promises? After a check ball a bot looks at the floor as it is now before he acts
Read by the Mediator: 23 Dec 2026, 02:05
| Job | Status | Needs |
|---|---|---|
| 03-checker | Done | - |

## 04: Which recordings show a full run, and a start into it?
| Job | Status | Needs |
|---|---|---|
| 04-researcher | Taken | - |
| 04-checker | Open | 04-researcher |

## 05: Which recordings show a hard stop, a turn right round and a sharp cut?
| Job | Status | Needs |
|---|---|---|
| 05-researcher | Done | - |
| 05-checker | Taken | 05-researcher |

## 06: Which recordings show standing ready, a defensive slide, running backwards and a pivot?
| Job | Status | Needs |
|---|---|---|
| 06-researcher | Taken | - |
| 06-checker | Open | 06-researcher |

## 07: Which recordings show a catch, a shot off the catch, a dribble on the move and a finish?
| Job | Status | Needs |
|---|---|---|
| 07-researcher | Taken | - |
| 07-checker | Open | 07-researcher |

## 08: How do others make a man steered by a stick out of recordings?
| Job | Status | Needs |
|---|---|---|
| 08-researcher | Done | - |
| 08-checker | Stuck: The brief says I must open the sources of the five most important numbers. Claude's safety check blocked one of them as 'Unauthorized Access': the public paper https://grail.cs.washington.edu/projects/motion-fields/motion-fields.pdf (Lee and others 2010, Tables 1 and 2). It also blocked some less important pages. Everything else is saved in results/08-check.md. May a checker open that paper with the web page reader, or do you accept the check with that one number marked as not checked? | 08-researcher |
