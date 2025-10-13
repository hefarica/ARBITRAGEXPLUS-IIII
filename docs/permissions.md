# Solving GitHub "workflow file" push failures

Root causes:
- Token lacks `workflow` (classic PAT) or **Actions: Read & write** (fine-grained PAT).
- Repo Actions disabled, or workflow permissions set to read-only.
- Branch protection disallows direct pushes; use PRs or adjust rules.

Fast fixes:
1) **Classic PAT**: Create with scopes `repo`, `workflow`. Set as credential for push.
2) **Fine-grained PAT**: Grant Actions RW for the target repo.
3) **Enable Actions**:
   ```bash
   gh api -X PUT repos/$OWNER/$REPO/actions/permissions -f enabled=true -f allowed_actions=all
   gh api -X PUT repos/$OWNER/$REPO/actions/permissions/workflow -f default_workflow_permissions=write -f can_approve_pull_request_reviews=true
   ```
4) **Deploy key (write)** + SSH push.
