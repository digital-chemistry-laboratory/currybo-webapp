import dayjs from "dayjs";

import localizedFormat from "dayjs/plugin/localizedFormat";
import "dayjs/locale/de-ch";
import "dayjs/locale/en-gb";

dayjs.extend(localizedFormat);

const localeMapping = {
  de: "de-ch",
  en: "en-gb",
};

export function getDateString(d: Date, locale: "de" | "en") {
  return dayjs(d)
    .locale(locale ? localeMapping[locale as "de" | "en"] : "en-gb")
    .format("LL");
}
