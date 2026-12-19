import { useTranslation } from 'react-i18next';

export interface Bi {
  en: string;
  fil: string;
}

export function useBilingual() {
  const { i18n } = useTranslation();
  const isFilipino = !!i18n.language?.startsWith('fil');
  const pick = (text: Bi) => (isFilipino ? text.fil : text.en);
  return { isFilipino, pick, locale: isFilipino ? 'fil-PH' : 'en-PH' };
}
