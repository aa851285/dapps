# Admin emails

Keep the backend's existing SMTP and `MAIL_*` variables. Set `ADMIN_NOTIFICATION_EMAIL` to the inbox that should receive sign-up alerts, sign-in alerts, and weekly reports. See [.env.example](.env.example) for the variable names.

Set `SMTP_SECURE=true` for implicit TLS or `false` for required STARTTLS. If omitted, implicit TLS is selected for port 465. The sending address comes from `MAIL_FROM_ADDRESS`, with `SMTP_FROM` and then `SMTP_USER` as fallbacks. `MAIL_FROM_NAME` and `MAIL_REPLY_TO` set the display name and reply-to address.

After the backend restarts, it sends an alert on each successful sign-up and explicit sign-in. Alerts include an account ID and UTC timestamp. Email errors are logged independently of authentication.

The backend checks for the previous completed Monday–Sunday UTC report at startup and every 15 minutes. It counts new accounts and successful sign-ins recorded since admin email was enabled. The first report can therefore have partial sign-in data. MongoDB tracks delivery so multiple app instances normally send one report per week. When automation is disabled, no mail is sent and sign-ins are not recorded for reporting.
