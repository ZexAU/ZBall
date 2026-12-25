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
Read by the Mediator: 23 Dec 2026, 12:20
| Job | Status | Needs |
|---|---|---|
| 04-researcher | Done | - |
| 04-checker | Done | 04-researcher |

## 05: Which recordings show a hard stop, a turn right round and a sharp cut?
Read by the Mediator: 23 Dec 2026, 12:20
| Job | Status | Needs |
|---|---|---|
| 05-researcher | Done | - |
| 05-checker | Done | 05-researcher |

## 06: Which recordings show standing ready, a defensive slide, running backwards and a pivot?
Read by the Mediator: 23 Dec 2026, 12:20
| Job | Status | Needs |
|---|---|---|
| 06-researcher | Done | - |
| 06-checker | Done | 06-researcher |

## 07: Which recordings show a catch, a shot off the catch, a dribble on the move and a finish?
Read by the Mediator: 23 Dec 2026, 12:20
| Job | Status | Needs |
|---|---|---|
| 07-researcher | Done | - |
| 07-checker | Done | 07-researcher |

## 08: How do others make a man steered by a stick out of recordings?
Read by the Mediator: 23 Dec 2026, 12:20
| Job | Status | Needs |
|---|---|---|
| 08-researcher | Done | - |
| 08-checker | Done | 08-researcher |

## 09: What does a bot guard get wrong when his man catches a pass and goes at once?
Read by the Mediator: 23 Dec 2026, 14:53
| Job | Status | Needs |
|---|---|---|
| 09-researcher | Done | - |
| 09-checker | Done | 09-researcher |

## 10: Does M187 do what it promises? He looks up at the ball without walking into his man
Read by the Mediator: 23 Dec 2026, 21:32
Used by the Mediator: 23 Dec 2026, 04:47 UTC
| Job | Status | Needs |
|---|---|---|
| 10-checker | Done | - |

## 11: Trial A: a man driven by searching all the recordings
Read by the Mediator: 23 Dec 2026, 23:55
| Job | Status | Needs |
|---|---|---|
| 11-researcher | Done | - |
| 11-checker | Done | 11-researcher |

## 12: Trial B: a man driven by hand-picked moves joined by recorded ones
Read by the Mediator: 24 Dec 2026, 00:20
| Job | Status | Needs |
|---|---|---|
| 12-researcher | Done | - |
| 12-checker | Done | 12-researcher |

## 13: Where else are there recordings of a man who changes direction quickly?
Read by the Mediator: 24 Dec 2026, 00:20
| Job | Status | Needs |
|---|---|---|
| 13-researcher | Done | - |
| 13-checker | Done | 13-researcher |

## 14: How does a jogging man get into a set move with no seam?
Read by the Mediator: 24 Dec 2026, 01:00
| Job | Status | Needs |
|---|---|---|
| 14-researcher | Done | - |
| 14-checker | Done | 14-researcher |

## 15: How does he break off a set move, and flow out of it?
Read by the Mediator: 24 Dec 2026, 01:00
| Job | Status | Needs |
|---|---|---|
| 15-researcher | Done | - |
| 15-checker | Done | 15-researcher |

## 16: While a set move plays, which body parts may still be calculated, and who leads?
Read by the Mediator: 24 Dec 2026, 01:00
| Job | Status | Needs |
|---|---|---|
| 16-researcher | Done | - |
| 16-checker | Done | 16-researcher |

## 17: For and against: a set move carries the man, our calculations build the bridges
Read by the Mediator: 24 Dec 2026, 01:12
| Job | Status | Needs |
|---|---|---|
| 17-reader-a | Done | 14-checker, 15-checker, 16-checker |
| 17-reader-b | Done | 14-checker, 15-checker, 16-checker |
| 17-referee | Done | 17-reader-a, 17-reader-b |

## 18: Ball trial C
Read by the Mediator: 24 Dec 2026, 01:18
| Job | Status | Needs |
|---|---|---|
| 18-researcher | Done | - |
| 18-checker | Done | 18-researcher |

## 19: Ball trial D
Read by the Mediator: 24 Dec 2026, 01:18
| Job | Status | Needs |
|---|---|---|
| 19-researcher | Done | - |
| 19-checker | Done | 19-researcher |

## 20: Does Trial A get better with more recordings, and which would help most?
Read by the Mediator: 24 Dec 2026, 01:18
| Job | Status | Needs |
|---|---|---|
| 20-researcher | Done | - |
| 20-checker | Done | 20-researcher |

## 21: What does RoboMoCap give Trial A?
Read by the Mediator: 24 Dec 2026, 01:14
| Job | Status | Needs |
|---|---|---|
| 21-researcher | Done | - |
| 21-checker | Done | 21-researcher |

## 22: The 180 in Trial A2's man, two ways
Read by the Mediator: 24 Dec 2026, 19:56
| Job | Status | Needs |
|---|---|---|
| 22-researcher | Done | - |
| 22-checker | Done | 22-researcher |

## 23: Ball trials E and F
Read by the Mediator: 24 Dec 2026, 19:56
| Job | Status | Needs |
|---|---|---|
| 23-researcher | Done | - |
| 23-checker | Done | 23-researcher |

## 24: The shortest way to get the new man into the real game
Read by the Mediator: 24 Dec 2026, 19:56
The page "In the game 1" did not work for CJ (24 Dec 02:14: "nothing like any of our tests", the button dead): `start.js` reads `$('netbtn')`, which is not there where WebRTC is blocked, as on claude.ai, so it stopped before the new man was switched on. He steered today's man only; his words say nothing about the new one. Mend: `if ($('netbtn')) ...`, tried by the Mediator with WebRTC taken away.
| Job | Status | Needs |
|---|---|---|
| 24-researcher | Done | - |
| 24-checker | Done | 24-researcher |

## 25: Does M195 do what it promises? With L2 you stop, and then you stand
Read by the Mediator: 24 Dec, 14:22
Used by the Mediator: 23 Dec 2026, 16:22 UTC
| Job | Status | Needs |
|---|---|---|
| 25-checker | Done | - |

## 26: One against one, both men of the new kind: tried two ways
Read by the Mediator: 24 Dec, 19:15
| Job | Status | Needs |
|---|---|---|
| 26-researcher | Done | - |
| 26-checker | Done | 26-researcher |

## 27: A sprint for the new man, from what we have: tried two ways
Read by the Mediator: 24 Dec 2026, 19:56
| Job | Status | Needs |
|---|---|---|
| 27-researcher | Done | - |
| 27-checker | Done | 27-researcher |

## 28: Does M178 do what it promises? The man of Trial A5, whole, on the real court: Practice, you alone, with the ball and the hoop
Read by the Mediator: 24 Dec, 17:28
Used by the Mediator: 24 Dec 2026, 06:26 UTC
| Job | Status | Needs |
|---|---|---|
| 28-checker | Done | - |

## 29: A sprint that looks like one, not like a faster jog
Read by the Mediator: 24 Dec, 19:15
| Job | Status | Needs |
|---|---|---|
| 29-researcher | Done | - |
| 29-checker | Done | 29-researcher |

## 30: One against one, second round: a guard that holds, and a camera to see him with
Read by the Mediator: 24 Dec 2026, 21:21
| Job | Status | Needs |
|---|---|---|
| 30-researcher | Done | - |
| 30-checker | Done | 30-researcher |

## 31: One against one, third round: a guard who believes less, and stands up to a man who backs in
Read by the Mediator: 24 Dec 2026, 23:05
| Job | Status | Needs |
|---|---|---|
| 31-researcher | Done | 30-checker |
| 31-checker | Done | 31-researcher |

## 32: Does M202 do what it promises? The new man's shot answers your own timing, the hoop is in the picture, and he is Trial A6
Read by the Mediator: 24 Dec 2026, 23:05
Used by the Mediator: 24 Dec 2026, 10:51 UTC
| Job | Status | Needs |
|---|---|---|
| 32-checker | Done | - |

## 33: With the ball he is a basketball player, not a runner with a ball added
Read by the Mediator: 25 Dec 2026, 03:36
| Job | Status | Needs |
|---|---|---|
| 33-researcher | Done | - |
| 33-checker | Done | 33-researcher |

## 34: Does M204 do what it promises? With a hand up the shoulder stays on the body
Read by the Mediator: 25 Dec 2026, 03:36
Used by the Mediator: 24 Dec 2026, 12:54 UTC
| Job | Status | Needs |
|---|---|---|
| 34-checker | Done | - |

## 35: Does M205 do what it promises? The new man's shot bar comes a beat after the shot begins, L2 is his own low dribble, and the camera stays calm
Read by the Mediator: 25 Dec 2026, 13:13
Used by the Mediator: 24 Dec 2026, 17:06 UTC
| Job | Status | Needs |
|---|---|---|
| 35-checker | Done | - |

## 36: V with his head up and a loose off arm
Read by the Mediator: 25 Dec 2026, 13:13
| Job | Status | Needs |
|---|---|---|
| 36-researcher | Done | - |
| 36-checker | Done | 36-researcher |

## 37: A sprinter's legs, not a distance runner's
Read by the Mediator: 25 Dec 2026, 13:13
| Job | Status | Needs |
|---|---|---|
| 37-researcher | Done | - |
| 37-checker | Done | 37-researcher |

## 38: Does M206 do what it promises? An arm stays on the body after a layup and after a pass too
Used by the Mediator: 25 Dec 2026, 02:43 UTC
| Job | Status | Needs |
|---|---|---|
| 38-checker | Open | - |

## 39: The repaired man, with V's flow
| Job | Status | Needs |
|---|---|---|
| 39-researcher | Open | - |
| 39-checker | Open | 39-researcher |

## 40: The hand changes by itself, out of what he does
| Job | Status | Needs |
|---|---|---|
| 40-researcher | Open | - |
| 40-checker | Open | 40-researcher |
