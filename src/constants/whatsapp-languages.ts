/**
 * Complete list of Meta Cloud API supported WhatsApp template languages.
 * Source: https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/supported-languages
 */

export interface WhatsAppLanguage {
  label: string;
  code: string;
  popular?: boolean;
}

export const WHATSAPP_LANGUAGES: WhatsAppLanguage[] = [
  // Popular — shown first
  { label: 'English (US)', code: 'en_US', popular: true },
  { label: 'English (UK)', code: 'en_GB', popular: true },
  { label: 'English (India)', code: 'en_IN', popular: true },
  { label: 'English', code: 'en', popular: true },
  { label: 'Hindi', code: 'hi', popular: true },
  { label: 'Arabic', code: 'ar', popular: true },
  { label: 'Spanish', code: 'es', popular: true },
  { label: 'Spanish (Mexico)', code: 'es_MX', popular: true },
  { label: 'Spanish (Spain)', code: 'es_ES', popular: true },
  { label: 'Portuguese (Brazil)', code: 'pt_BR', popular: true },
  { label: 'French', code: 'fr', popular: true },
  { label: 'German', code: 'de', popular: true },
  { label: 'Chinese (China)', code: 'zh_CN', popular: true },
  { label: 'Indonesian', code: 'id', popular: true },
  { label: 'Italian', code: 'it', popular: true },
  { label: 'Japanese', code: 'ja', popular: true },
  { label: 'Korean', code: 'ko', popular: true },
  // Indian Regional
  { label: 'Tamil', code: 'ta' },
  { label: 'Telugu', code: 'te' },
  { label: 'Bengali', code: 'bn' },
  { label: 'Bengali (India)', code: 'bn_IN' },
  { label: 'Marathi', code: 'mr' },
  { label: 'Gujarati', code: 'gu' },
  { label: 'Kannada', code: 'kn' },
  { label: 'Malayalam', code: 'ml' },
  { label: 'Punjabi', code: 'pa' },
  { label: 'Urdu', code: 'ur' },
  // All remaining in alphabetical order
  { label: 'Afrikaans', code: 'af' },
  { label: 'Albanian', code: 'sq' },
  { label: 'Arabic (Egypt)', code: 'ar_EG' },
  { label: 'Arabic (UAE)', code: 'ar_AE' },
  { label: 'Arabic (Lebanon)', code: 'ar_LB' },
  { label: 'Arabic (Morocco)', code: 'ar_MA' },
  { label: 'Arabic (Qatar)', code: 'ar_QA' },
  { label: 'Azerbaijani', code: 'az' },
  { label: 'Belarusian', code: 'be_BY' },
  { label: 'Bulgarian', code: 'bg' },
  { label: 'Catalan', code: 'ca' },
  { label: 'Chinese (Hong Kong)', code: 'zh_HK' },
  { label: 'Chinese (Taiwan)', code: 'zh_TW' },
  { label: 'Croatian', code: 'hr' },
  { label: 'Czech', code: 'cs' },
  { label: 'Danish', code: 'da' },
  { label: 'Dari', code: 'prs_AF' },
  { label: 'Dutch', code: 'nl' },
  { label: 'Dutch (Belgium)', code: 'nl_BE' },
  { label: 'English (UAE)', code: 'en_AE' },
  { label: 'English (Australia)', code: 'en_AU' },
  { label: 'English (Canada)', code: 'en_CA' },
  { label: 'English (Ghana)', code: 'en_GH' },
  { label: 'English (Ireland)', code: 'en_IE' },
  { label: 'English (Jamaica)', code: 'en_JM' },
  { label: 'English (Malaysia)', code: 'en_MY' },
  { label: 'English (New Zealand)', code: 'en_NZ' },
  { label: 'English (Qatar)', code: 'en_QA' },
  { label: 'English (Singapore)', code: 'en_SG' },
  { label: 'English (Uganda)', code: 'en_UG' },
  { label: 'English (South Africa)', code: 'en_ZA' },
  { label: 'Estonian', code: 'et' },
  { label: 'Filipino', code: 'fil' },
  { label: 'Finnish', code: 'fi' },
  { label: 'French (Belgium)', code: 'fr_BE' },
  { label: 'French (Canada)', code: 'fr_CA' },
  { label: 'French (Switzerland)', code: 'fr_CH' },
  { label: 'French (Côte d\'Ivoire)', code: 'fr_CI' },
  { label: 'French (Morocco)', code: 'fr_MA' },
  { label: 'Georgian', code: 'ka' },
  { label: 'German (Austria)', code: 'de_AT' },
  { label: 'German (Switzerland)', code: 'de_CH' },
  { label: 'Greek', code: 'el' },
  { label: 'Hausa', code: 'ha' },
  { label: 'Hebrew', code: 'he' },
  { label: 'Hungarian', code: 'hu' },
  { label: 'Irish', code: 'ga' },
  { label: 'Kazakh', code: 'kk' },
  { label: 'Kinyarwanda', code: 'rw_RW' },
  { label: 'Kyrgyz', code: 'ky_KG' },
  { label: 'Lao', code: 'lo' },
  { label: 'Latvian', code: 'lv' },
  { label: 'Lithuanian', code: 'lt' },
  { label: 'Macedonian', code: 'mk' },
  { label: 'Malay', code: 'ms' },
  { label: 'Norwegian', code: 'nb' },
  { label: 'Pashto', code: 'ps_AF' },
  { label: 'Persian', code: 'fa' },
  { label: 'Polish', code: 'pl' },
  { label: 'Portuguese (Portugal)', code: 'pt_PT' },
  { label: 'Romanian', code: 'ro' },
  { label: 'Russian', code: 'ru' },
  { label: 'Serbian', code: 'sr' },
  { label: 'Sinhala', code: 'si_LK' },
  { label: 'Slovak', code: 'sk' },
  { label: 'Slovenian', code: 'sl' },
  { label: 'Spanish (Argentina)', code: 'es_AR' },
  { label: 'Spanish (Chile)', code: 'es_CL' },
  { label: 'Spanish (Colombia)', code: 'es_CO' },
  { label: 'Spanish (Costa Rica)', code: 'es_CR' },
  { label: 'Spanish (Dominican Republic)', code: 'es_DO' },
  { label: 'Spanish (Ecuador)', code: 'es_EC' },
  { label: 'Spanish (Honduras)', code: 'es_HN' },
  { label: 'Spanish (Panama)', code: 'es_PA' },
  { label: 'Spanish (Peru)', code: 'es_PE' },
  { label: 'Spanish (Uruguay)', code: 'es_UY' },
  { label: 'Swahili', code: 'sw' },
  { label: 'Swedish', code: 'sv' },
  { label: 'Thai', code: 'th' },
  { label: 'Turkish', code: 'tr' },
  { label: 'Ukrainian', code: 'uk' },
  { label: 'Uzbek', code: 'uz' },
  { label: 'Vietnamese', code: 'vi' },
  { label: 'Zulu', code: 'zu' },
];

/** Set of all valid codes for O(1) validation */
export const WHATSAPP_LANGUAGE_CODES = new Set(WHATSAPP_LANGUAGES.map(l => l.code));

/** Sorted list: popular first, then alphabetical */
export const WHATSAPP_LANGUAGES_SORTED: WhatsAppLanguage[] = [
  ...WHATSAPP_LANGUAGES.filter(l => l.popular),
  ...WHATSAPP_LANGUAGES.filter(l => !l.popular).sort((a, b) => a.label.localeCompare(b.label)),
];

/** Returns the display label for a given code, or the code itself as fallback */
export function getLanguageLabel(code: string): string {
  return WHATSAPP_LANGUAGES.find(l => l.code === code)?.label ?? code.toUpperCase();
}
