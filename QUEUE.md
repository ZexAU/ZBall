# Research queue

`job.py` reads and changes this file. A job is ready when its Status is Open and everything under Needs is Done. Jobs are taken from the top.
Status is one of: Open, Taken, Done, or Stuck with a reason. No findings in this file, because every thread sees it.

## 01: Were these five tasks rightly closed? M148, M151, M152, M156, M157
| Job | Status | Needs |
|---|---|---|
| 01-checker | Taken | - |
