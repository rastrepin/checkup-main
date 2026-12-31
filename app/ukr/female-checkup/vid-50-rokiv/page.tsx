import AgeNoCityPage, { ageNoCityMetadata } from '@/components/age/AgeNoCityPage';

// Сторінка без міста; сторінки міст – ./{місто}/page.tsx. Тексти – content/age/female-vid-50-rokiv.md.

export const revalidate = 3600;

export const metadata = ageNoCityMetadata('female', 'vid-50-rokiv');

export default function Page() {
  return <AgeNoCityPage gender="female" seg="vid-50-rokiv" />;
}
