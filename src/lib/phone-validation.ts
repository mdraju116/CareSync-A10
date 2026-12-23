type CountryRule = {
  country: string;
  callingCode: string;
  trunkPrefix: string;
  isValidNationalNumber: (digits: string) => boolean;
  isValidLocalNumber: (digits: string) => boolean;
};

export const phoneCountries: CountryRule[] = [
  { country: "Bangladesh", callingCode: "880", trunkPrefix: "0", isValidNationalNumber: (digits) => /^1[3-9]\d{8}$/.test(digits), isValidLocalNumber: (digits) => /^01[3-9]\d{8}$/.test(digits) },
  { country: "India", callingCode: "91", trunkPrefix: "0", isValidNationalNumber: (digits) => /^[6-9]\d{9}$/.test(digits), isValidLocalNumber: (digits) => /^[6-9]\d{9}$/.test(digits) },
  { country: "Pakistan", callingCode: "92", trunkPrefix: "0", isValidNationalNumber: (digits) => /^3\d{9}$/.test(digits), isValidLocalNumber: (digits) => /^03\d{9}$/.test(digits) },
  { country: "Nepal", callingCode: "977", trunkPrefix: "0", isValidNationalNumber: (digits) => /^9[78]\d{8}$/.test(digits), isValidLocalNumber: (digits) => /^9[78]\d{8}$/.test(digits) },
  { country: "United States or Canada", callingCode: "1", trunkPrefix: "", isValidNationalNumber: (digits) => /^[2-9]\d{2}[2-9]\d{6}$/.test(digits), isValidLocalNumber: (digits) => /^[2-9]\d{2}[2-9]\d{6}$/.test(digits) },
  { country: "United Kingdom", callingCode: "44", trunkPrefix: "0", isValidNationalNumber: (digits) => /^7\d{9}$/.test(digits), isValidLocalNumber: (digits) => /^07\d{9}$/.test(digits) },
  { country: "United Arab Emirates", callingCode: "971", trunkPrefix: "0", isValidNationalNumber: (digits) => /^5\d{8}$/.test(digits), isValidLocalNumber: (digits) => /^05\d{8}$/.test(digits) },
  { country: "Australia", callingCode: "61", trunkPrefix: "0", isValidNationalNumber: (digits) => /^4\d{8}$/.test(digits), isValidLocalNumber: (digits) => /^04\d{8}$/.test(digits) },
];

export function localPhoneValue(value: string, callingCode: string): string {
  const compact = value.replace(/\D/g, "");
  const internationalDigits = compact.startsWith(callingCode) ? compact.slice(callingCode.length) : "";
  if (!internationalDigits) return compact;
  const country = phoneCountries.find((rule) => rule.callingCode === callingCode);
  return country ? `${country.trunkPrefix}${internationalDigits}` : internationalDigits;
}

export function internationalPhoneValue(value: string, callingCode: string): string {
  const country = phoneCountries.find((rule) => rule.callingCode === callingCode);
  let digits = value.replace(/\D/g, "");
  if (country?.trunkPrefix && digits.startsWith(country.trunkPrefix)) digits = digits.slice(country.trunkPrefix.length);
  return digits ? `+${callingCode}${digits}` : "";
}

export function parsePhoneValue(value: string): { callingCode: string; localNumber: string } {
  const compact = value.replace(/\D/g, "");
  if (value.trim().startsWith("+") || value.trim().startsWith("00")) {
    const digits = value.trim().startsWith("00") ? compact.slice(2) : compact;
    const country = phoneCountries.find((rule) => digits.startsWith(rule.callingCode));
    if (country) return { callingCode: country.callingCode, localNumber: `${country.trunkPrefix}${digits.slice(country.callingCode.length)}` };
  }
  return { callingCode: phoneCountries[0].callingCode, localNumber: compact };
}

export function phoneNumberError(value: string, callingCode?: string): string | null {
  const input = value.trim();
  if (!input) return null;
  if (!/^[+\d\s().-]+$/.test(input)) return "Use digits, an optional country code, and common separators only.";

  const compact = input.replace(/[\s().-]/g, "");
  if (callingCode) {
    const country = phoneCountries.find((rule) => rule.callingCode === callingCode);
    let nationalDigits = compact.replace(/\D/g, "");
    if (country?.trunkPrefix && nationalDigits.startsWith(country.trunkPrefix)) nationalDigits = nationalDigits.slice(country.trunkPrefix.length);
    if (country?.isValidNationalNumber(nationalDigits)) return null;
    return `Enter a valid ${country?.country ?? "country"} mobile number.`;
  }
  const international = compact.startsWith("+") || compact.startsWith("00");
  const digits = compact.startsWith("00") ? compact.slice(2) : compact.replace(/^\+/, "");

  if (international) {
    const country = phoneCountries.find((rule) => digits.startsWith(rule.callingCode));
    if (country && country.isValidNationalNumber(digits.slice(country.callingCode.length))) return null;
    return "Enter a valid mobile number for Bangladesh, India, Pakistan, Nepal, the US/Canada, the UK, the UAE, or Australia.";
  }

  if (phoneCountries.some((rule) => rule.isValidLocalNumber(digits))) return null;
  return "Enter a valid mobile number, such as 01XXXXXXXXX for Bangladesh, 10 digits for India, or include the country code.";
}
