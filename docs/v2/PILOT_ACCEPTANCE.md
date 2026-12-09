# Private pilot acceptance

Use the reviewed Draft PR head. A local Git checkout plus a private preview is sufficient. There is no Pages step in this procedure.

## Computer

1. In a clean checkout, run `git fetch origin pull/362/head` and `git rev-parse FETCH_HEAD`. Compare the output with the head SHA in the current acceptance handoff for [Draft PR #362](https://github.com/eluyz/math-tutor-app/pull/362). Run `git switch --detach FETCH_HEAD` once they match. Use Node 24 and run `npm ci`.
2. For the production bundle, run `npm run build` and `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort`. Open `http://127.0.0.1:4173/math-tutor-app/` in a separate browser profile. Loopback is a browser secure context and supports Learning Evidence.
3. For fixture-based Review and Progress acceptance, start a separate local development origin with `npm run dev -- --host 127.0.0.1 --port 4318 --strictPort`. Open `http://127.0.0.1:4318/math-tutor-app/docs/v2/acceptance/` first and select **Create sample activity**. The loader requires a secure development origin with empty browser storage, then stores one independent result, one assisted result and an overdue first review through the existing evidence API. It does not run from the production bundle. The fixture labels its records as test activity before creating them. Use the same origin when opening its Review and Progress links.

## Physical phone

Use the computer and phone on the same trusted private network. Serve the selected loopback port through an authenticated HTTPS reverse proxy bound to the computer's private LAN address. HTTPS is required because `crypto.randomUUID` and Web Crypto are used by the app. A raw `http://` LAN IP is insufficient for this acceptance.

For example, use Caddy with a LAN address such as `192.168.1.34` and a temporary owner credential generated with `caddy hash-password`. Substitute the actual private address and hash. Use `127.0.0.1:4318` for the acceptance fixture or `127.0.0.1:4173` for the production bundle.

```caddyfile
https://192.168.1.34:8443 {
    bind 192.168.1.34
    tls internal
    basic_auth {
        owner INSERT_PASSWORD_HASH
    }
    reverse_proxy 127.0.0.1:4318
}
```

Run `caddy run --config ./Caddyfile`. Allow only this private-network port in the local firewall. Transfer Caddy's **public** local CA certificate to the owner's phone using a trusted local method. The certificate is under `pki/authorities/local/root.crt` in Caddy's application data directory. On iOS, enable full trust for this certificate under Certificate Trust Settings after installing its profile. On Android, install it as a user CA and confirm the test browser accepts it. Never transfer its private key. If the device is managed and rejects local CAs, use an owner-only authenticated HTTPS Cloud preview with the app port configured, or have the owner use their existing trusted private HTTPS service.

Open `https://192.168.1.34:8443/math-tutor-app/` with the actual address and authenticate. To use the fixture on the phone, open `/math-tutor-app/docs/v2/acceptance/` first on the same address. Desktop and mobile each have their own browser database. Run UAT-01–07 from [QA findings](QA_FINDINGS.md), including real keyboard or assistive technology where available. Stop the proxy after the session and remove its temporary credential and device trust. Keep the tested SHA, device/browser versions, expected/observed results, and date in the owner record.

Repeat the notation check with the same SHA on the computer and iPhone. Use the Mathematics lesson, practice and exam views to verify stacked matrices, a system with one brace, complex fractions and the worked steps. Check a limit and definite integral in the labs. Switch between PL and EN, then confirm the same mathematical expression remains visible. Record device and browser versions, formula or task identifiers, plus any legibility or overflow issues. [Notation checklist](UX_UI_SPEC.md#mathematical-notation)
