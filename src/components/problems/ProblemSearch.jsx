import { Search } from 'lucide-react';
import { useLanguage } from '../../i18n';
export default function ProblemSearch({value,onChange}) {
  const { t } = useLanguage();
  return <div className="search-box"><Search size={20} aria-hidden="true"/><input type="search" aria-label={t('Rechercher un problème, une catégorie...')} value={value} onChange={e=>onChange(e.target.value)} placeholder={t('Rechercher un problème, une catégorie...')}/></div>;
}
