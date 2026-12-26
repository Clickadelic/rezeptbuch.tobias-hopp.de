import MainSidebar from '@/components/sidebars/MainSidebar';
import SidebarLeftLayout from '@/layouts/SidebarLeftLayout';
import FaqAccordeon from '@/components/reusables/FaqAccordeon';

/**
 * Faq Page
 *
 * This page shows some frequent questions and answers. It includes an accordeon.
 *
 * @return {JSX.Element} The frontpage component.
 */
export default function Faq() {
    return (
        <SidebarLeftLayout
            sidebar={<MainSidebar />}
            title="FAQ"
            showTitle={false}
            description="FAQ - französisch für Alles an seinem Platz (vor Arbeitsbeginn). Hier geht's um den Umgang mit Küchenutensilien und Lebensmitteln in der Küche."
        >
            <FaqAccordeon isExtendet={true} />
        </SidebarLeftLayout>
    );
}
