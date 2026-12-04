export interface AlertSender {
  send(contactType: 'email' | 'push', contactValue: string, message: string): Promise<void>;
}

/** Default sender: logs only. Real delivery needs a provider — e.g. Resend
 * or SendGrid for email, Web Push (VAPID keys) for push — and credentials
 * that live in env vars only, per the build spec. Swap this out once
 * those are available; nothing else in this file needs to change, since
 * alerts.ts and watcher.ts only depend on the AlertSender interface. */
export class ConsoleAlertSender implements AlertSender {
  async send(contactType: 'email' | 'push', contactValue: string, message: string): Promise<void> {
    console.log(`[alert:${contactType}] to ${contactValue}: ${message}`);
  }
}
