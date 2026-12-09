import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { Container } from '@/components/ui/Container';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface StageStubPageProps {
  titleRu: string;
  titleKk: string;
}

export function StageStubPage({ titleRu, titleKk }: StageStubPageProps) {
  const { language, t } = useLanguage();
  const title = language === 'kk' ? titleKk : titleRu;

  return (
    <section className="py-24 lg:py-32 bg-cream">
      <Container className="max-w-3xl text-center space-y-6">
        <Badge variant="gold">{t.stageStub.badge}</Badge>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-espresso">
          {t.stageStub.titlePrefix} <span className="italic text-gold-dark">{title}</span>
        </h1>
        <p className="text-base text-umber leading-relaxed">{t.stageStub.description}</p>
        <div className="pt-4">
          <Button to="/" variant="primary">
            <ArrowLeft className="h-4 w-4" />
            {t.stageStub.backHome}
          </Button>
        </div>
      </Container>
    </section>
  );
}
