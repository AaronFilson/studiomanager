-- A person can switch their own account off, and back on by signing in again (ADR 28).
--
-- While it is off, the API refuses them everywhere but their own account: in every studio, and
-- through every API token and MCP token they hold. Studio notices aren't emailed to them. Nothing
-- is removed: memberships, roles and records stay as they are, which is what makes it reversible.
-- This is not deletion.

ALTER TABLE account ADD COLUMN deactivated_at timestamptz;
