# MANUS — GitHub + Sheets Autonomy Checklist

## A. GitHub permissions (solve push failure for workflows)
1. Authenticate `gh`: `gh auth login`.
2. Ensure Actions enabled for the repo:
   ```bash
   gh api -X PUT repos/$OWNER/$REPO/actions/permissions -f enabled=true -f allowed_actions=all
   gh api -X PUT repos/$OWNER/$REPO/actions/permissions/workflow -f default_workflow_permissions=write -f can_approve_pull_request_reviews=true
   ```
3. If branch protection blocks workflow file updates, allow pushes by maintainers and GitHub Apps or push via PR:
   ```bash
   # example (adjust body to your policy)
   gh api -X PUT repos/$OWNER/$REPO/branches/$BRANCH/protection \
     -H "Accept: application/vnd.github+json" \
     -f enforce_admins=true \
     -F required_pull_request_reviews='{"required_approving_review_count":1}'
   ```
4. Use a PAT with `workflow` scope **or** a Fine-grained PAT granting **Actions: Read & write** to this repo.
5. Alternatively, add a **Deploy Key (write)**:
   ```bash
   ./scripts/add-deploy-key.sh $OWNER $REPO
   GIT_SSH_COMMAND="ssh -i ~/.ssh/$REPO_deploy" git push origin main
   ```

## B. Secrets & environments
- Set `API_KEY`, `NO_MOCK=true`, `DATA_VERSION`, `GOOGLE_SA_JSON`, `REDIS_URL` as repo secrets.
- Frontend origins whitelist in `FRONTEND_ORIGINS` (comma-separated).

## C. Sheets connectivity
- Add Script Properties in GAS: `BACKEND_URL`, `API_KEY`.
- Verify `Push Config` (200) and `Pull State` writes tables.

## D. No-mock policy
- `/ops/mock-status` must return `forbidden: true` in prod.
- All discover endpoints must return real data.

## E. Acceptance
- 10 chains active → ≥50 DEX discovered → ≥60 assets → 40–60 pairs → ranked routes 2–3 legs.
- Health panel shows ACTIVO (verde) for all components.
