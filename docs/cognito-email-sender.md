# Cognito email sender — custom FROM address

Status: **researched, not applied**. The pool still sends from Cognito's
default `no-reply@verificationemail.com` (confirmed default in
[AWS CloudFormation docs](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-properties-cognito-userpool-emailconfiguration.html)).
Changing it is a **console/API change — the user runs these steps**, the
agent only prepared them (working rule: no side-effecting commands without
explicit approval).

Pool: `eu-west-3_ef1uEzee6`, client `ln2cjlpn66bt33ll76ipssqdv`, hosted UI
`https://auth.vocabula.dev` (managed login v2). All email (sign-up
verification, forgot-password codes) goes through the **user pool** email
configuration, not the app client.

## Goal

Send from `Vocabula <no-reply@vocabula.dev>` (reply-to `support@vocabula.dev`)
instead of `no-reply@verificationemail.com`, using Amazon SES.

## Why SES is required

Cognito's default sender has a low daily quota and the unbranded address.
A custom FROM requires an **SES verified identity** and
`EmailSendingAccount = DEVELOPER` on the pool. Facts verified against
[Amazon Cognito message customizations](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pool-settings-message-customizations.html)
and the [EmailConfigurationType API](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_EmailConfigurationType.html).

## Prerequisites (SES, same region as the pool: eu-west-3)

1. **SES → Verified identities → Create identity → Domain `vocabula.dev`**
   (easy DKIM). SES returns 3 CNAME records — add them to the `vocabula.dev`
   DNS zone (wherever DNS is hosted). Wait for status "Verified".
2. Recommended for deliverability: SPF TXT on `vocabula.dev`
   (`v=spf1 include:amazonses.com ~all`) and a DMARC TXT on
   `_dmarc.vocabula.dev` (e.g. `v=DMARC1; p=quarantine;`).
3. **SES → Account dashboard → request production access** (exit sandbox),
   otherwise only verified addresses can receive mail.

## Apply to the user pool

Console path (current Cognito console):
**User pools → `eu-west-3_ef1uEzee6` → Authentication methods → Email
configuration → Edit**:

- Email sending: **Send email with Amazon SES (DEVELOPER)**
- SES Region: **eu-west-3** (must match the pool region)
- FROM email address: pick a **verified SES email address**, e.g.
  `no-reply@vocabula.dev` (create it as an email identity first if the
  console only lists addresses, not domain addresses)
- FROM sender name: `Vocabula`
- Reply-to (optional): `support@vocabula.dev` — also verify this address in SES

Console limitation (per API docs): the console only lets you pick a verified
**email address** as FROM, not an arbitrary address on a verified domain. To
use a domain-level FROM, use the CLI/API instead:

```bash
aws cognito-idp update-user-pool \
  --user-pool-id eu-west-3_ef1uEzee6 \
  --region eu-west-3 \
  --email-configuration \
    EmailSendingAccount=DEVELOPER,\
    SourceArn=arn:aws:ses:eu-west-3:<ACCOUNT_ID>:identity/vocabula.dev,\
    From='Vocabula <no-reply@vocabula.dev>',\
    ReplyToEmailAddress=support@vocabula.dev
```

Replace `<ACCOUNT_ID>` with the AWS account ID. When
`EmailSendingAccount=DEVELOPER` is set, Cognito automatically creates the
service-linked role `AWSServiceRoleForAmazonCognitoIdpEmailService` that
permits it to call SES — no extra sending-authorization policy needed.

## Verify

1. In the app: sign out → "forgot password" for a test account → the email
   should arrive from `Vocabula <no-reply@vocabula.dev>`.
2. Check SES → Sending statistics for bounce/complaint rates after launch.

## Rollback

Same console screen: set Email configuration back to **"Send email with
Cognito"** (default), or CLI `EmailSendingAccount=COGNITO_DEFAULT`.
