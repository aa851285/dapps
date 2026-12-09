# Admin emails

Add the settings in [.env.example](.env.example) to the backend's existing environment. Set `ADMIN_NOTIFICATION_EMAIL` to the admin inbox and use the mail host, port and mailbox credentials from your hosting provider. The example uses `notifications@lastlinkdating.com` as the sending mailbox. Port 465 uses implicit TLS and other ports require STARTTLS.

After the backend restarts, it sends an alert on each successful sign-up and explicit sign-in. Alerts include an account ID and UTC timestamp. Email errors are logged independently of authentication.

The backend checks for the previous completed Monday–Sunday UTC report at startup and every 15 minutes. It counts new accounts and successful sign-ins recorded since admin email was enabled. The first report can therefore have partial sign-in data. MongoDB tracks delivery so multiple app instances normally send one report per week. When automation is disabled, no mail is sent and sign-ins are not recorded for reporting.
