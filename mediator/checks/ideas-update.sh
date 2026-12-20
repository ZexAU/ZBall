#!/bin/bash
# Rewrites where each of CJ's console ideas is (branch `ideas`) and pushes it; prints what stands in new/. Run from the repo: bash mediator/checks/ideas-update.sh
R=$(git rev-parse --show-toplevel) && cd "$R" && git fetch -q origin ideas && rm -rf /tmp/id && git worktree prune && git worktree add -q --detach /tmp/id FETCH_HEAD || exit 1
echo "new ideas:"; ls /tmp/id/new 2>/dev/null; echo "taken:"; python3 mediator/checks/ideas-status.py /tmp/id
cd /tmp/id && { git diff --quiet || { git -c user.name="ZBall Mediator" -c user.email=mediator@zball commit -qam "Where each idea is now" && git push origin HEAD:ideas 2>&1 | tail -1; }; }
