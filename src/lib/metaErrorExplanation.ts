export interface MetaErrorExplanation {
  title: string;
  /** What went wrong, and what already exists in their ad account. */
  description: string;
  /** What the person should do about it. */
  action: string;
  /** A page where they can fix it, when we know one. */
  url?: string;
  /** Meta's trace id, to quote to support. */
  refId?: string;
}

/** Where the wizard was when it failed, so the message can say what already exists. */
export type AdStage = "campaign" | "adset" | "image" | "ad";

const STAGE_NAME: Record<AdStage, string> = {
  campaign: "creating the campaign",
  adset: "creating the ad set",
  image: "uploading the image",
  ad: "creating the ad",
};

const CREATED_BEFORE: Record<AdStage, string> = {
  campaign: "",
  adset: "The campaign was created and is paused.",
  image: "The campaign and ad set were created and are paused.",
  ad: "The campaign, ad set and creative were created and are paused; nothing is running or being charged.",
};

/** The API sends Meta's error as JSON text; anything else is plain text. */
function parse(message: string): any {
  try {
    const value = JSON.parse(message);
    return value?.error && typeof value.error === "object" ? { ...value, ...value.error } : value;
  } catch {
    return { message };
  }
}

/**
 * Turn what the API returned into something the person can act on.
 * Only errors we have seen or that Meta documents get their own text; every other error shows Meta's own
 * wording together with the codes to quote to support.
 */
export function explainMetaError(rawMessage: string, stage: AdStage): MetaErrorExplanation {
  const e = parse(rawMessage || "");
  const subcode = Number(e.error_subcode) || undefined;
  const code = Number(e.code) || undefined;
  const refId = e.fbtrace_id || undefined;
  const made = CREATED_BEFORE[stage];
  const withMade = (text: string) => (made ? `${text} ${made}` : text);

  if (e.error_type === "TOS_REQUIRED" || subcode === 1815089 || subcode === 1892181) {
    return {
      title: "Accept Meta's Lead Generation Terms for your Page",
      description: withMade("Meta does not let a Page run lead ads until it has accepted the Lead Generation Terms of Service."),
      action: "Open the link, accept the terms with an account that has full control of the Page, then launch the campaign again.",
      url: e.tos_url,
      refId,
    };
  }

  if (subcode === 1359188) {
    return {
      title: "Add a payment method to your ad account",
      description: withMade("Meta does not let an ad account without a payment method create ads."),
      action: "Open Billing in Meta Ads Manager, add a card or other payment method to this ad account, then launch the campaign again.",
      refId,
    };
  }

  if (code === 190) {
    return {
      title: "Your Facebook connection has expired",
      description: "Facebook no longer accepts the saved login for this account.",
      action: "Go to Integrations, reconnect Facebook, then launch the campaign again.",
      refId,
    };
  }

  if (code === 200 || code === 10 || code === 294) {
    return {
      title: "Facebook did not allow this action",
      description: withMade(e.error_user_msg || e.message || "A permission is missing."),
      action: "Reconnect Facebook and accept every permission, and make sure you have full access to the Page and the ad account.",
      refId,
    };
  }

  if (code === 4 || code === 17 || code === 32 || code === 613) {
    return {
      title: "Facebook is limiting requests right now",
      description: withMade("Too many requests were sent to Facebook in a short time."),
      action: "Wait a few minutes, then launch the campaign again.",
      refId,
    };
  }

  const reason = e.error_user_msg || e.message || "Facebook did not accept the request.";
  const codes = [code && `code ${code}`, subcode && `subcode ${subcode}`].filter(Boolean).join(", ");
  return {
    title: e.error_user_title || `Facebook stopped while ${STAGE_NAME[stage]}`,
    description: withMade(`${reason}${codes ? ` (${codes})` : ""}`),
    action: "Fix what Meta describes above and launch again. If you are not sure how, send the Ref ID below to support.",
    refId,
  };
}
