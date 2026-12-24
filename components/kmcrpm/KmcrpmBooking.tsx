// Запис на сторінках закладу КМЦРПМ: банер, закріплена кнопка і вікно з телефонами реєстратури (обидва номери).

import CtaBanner from '@/components/frame/CtaBanner';
import { DoctorBookCta } from '@/components/doctor/DoctorBookingFlow';
import DoctorStickyCta from '@/components/doctor/DoctorStickyCta';
import RegistryPhones from './RegistryPhones';

const ID = 'zapys';

export function KmcrpmBookingBanner({ tone }: { tone: 'white' | 'muted' }) {
  return (
    <CtaBanner
      id={ID}
      tone={tone}
      h2="Записатися до лікаря"
      text={<p>Запис веде реєстратура КМЦРПМ за телефоном, з 8:00 до 15:00.</p>}
      cta={<DoctorBookCta sourceCta="doctor_cta_banner" label="Записатися" className="w-full sm:w-auto" />}
    />
  );
}

export function KmcrpmBookingLayer() {
  return (
    <>
      <DoctorStickyCta revealAfterId="hero" hideWhenVisibleId={ID} />
      <RegistryPhones services={['consultation', 'uzd']} />
    </>
  );
}
