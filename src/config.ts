// Bank-owned values that are not customer data. Set per environment; the fallbacks are placeholders until the bank confirms them.
export const config = {
  get openAccountUrl(): string {
    return process.env.NEXT_PUBLIC_OPEN_ACCOUNT_URL ?? "https://example.com/open-account";
  },
  get supportPhone(): string {
    return process.env.NEXT_PUBLIC_SUPPORT_PHONE ?? "[support phone to be confirmed]";
  },
  get dialCode(): string {
    return process.env.NEXT_PUBLIC_ACCOUNT_NUMBER_DIAL_CODE ?? "[dial code to be confirmed]";
  },
};
