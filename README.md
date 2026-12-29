# Vantins Insurance

Bilingual commercial insurance website, quote and campaign forms, help center, and Stripe payment portal.

## Development and production (Node.js / Next.js)

```sh
npm ci
npm run build
npm start
```

For Hostinger deployment and environment configuration, see [HOSTINGER_SETUP.md](HOSTINGER_SETUP.md). The application requires a Node.js runtime; deploying the repository as PHP or plain HTML will not work.

- [Lead webhook setup](LEAD_WEBHOOK_SETUP.md)
- [Trucking registration setup](TRUCKING_REGISTRATION_SETUP.md)
- [Payment setup](PAYMENTS_SETUP.md)

Never commit production secrets. Use `.env.example` as a reference only. The payment portal stays disabled until all required variables are configured and approval flags are set.
