# BigBean Backup and Recovery

## Firestore Export

Use Firebase's managed export for production backups:

```bash
gcloud firestore export gs://YOUR_BACKUP_BUCKET/bigbean/$(date +%Y-%m-%d)
```

Schedule this command daily with Cloud Scheduler or a secured CI job. The bucket should have retention enabled and access limited to project owners.

## Firestore Restore

Restore a known-good export with:

```bash
gcloud firestore import gs://YOUR_BACKUP_BUCKET/bigbean/YYYY-MM-DD
```

## Lightweight CSV Reports

Managers can export order history from `admin.html`. This is a reporting export only; it is not a full recovery backup because it does not include menu, config, promotions, users, or audit logs.

## Recovery Checklist

1. Disable public ordering while restoring.
2. Import the selected Firestore backup.
3. Verify `menu`, `config/app`, `promotions`, `orders`, `users`, and `audit_logs`.
4. Re-enable ordering and place a test order.
