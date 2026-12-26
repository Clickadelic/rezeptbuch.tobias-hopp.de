import MainSidebar from '@/components/sidebars/MainSidebar';
import SidebarLeftLayout from '@/layouts/SidebarLeftLayout';
import TitleBlock from '@/components/reusables/Blocks/TitleBlock';
import Seperator from '@/components/reusables/Seperator';

import { HiOutlineQuestionMarkCircle } from 'react-icons/hi2';
import { TbSalt } from 'react-icons/tb';
import { MdOutlineQueryStats } from 'react-icons/md';
import { FaRegHeart } from 'react-icons/fa6';
import { IoMdArrowForward } from 'react-icons/io';
import imgUrl from '@images/svg/Kitchen-appliances-bro.svg';
import { SharedPageProps } from '@/types';

/**
 * MisEnPlace Page (French for "everything in place")
 *
 * This page is the root route of the application and displays
 * content blocks or seperators.
 *
 * @return {JSX.Element} The frontpage component.
 */
export default function MisEnPlace() {
    return (
        <SidebarLeftLayout
            sidebar={<MainSidebar />}
            title="Mis en place"
            showTitle={false}
            description="Mis en place - französisch für Alles an seinem Platz (vor Arbeitsbeginn). Hier geht's um den Umgang mit Küchenutensilien und Lebensmitteln in der Küche."
        >
            <TitleBlock
                icon={<FaRegHeart className="text-primary size-6 mt-1" />}
                title="Mis en place"
                punchline="Alles an seinem Ort."
            />
            <p>
                Eine Küche ist ein Arbeitsplatz wie jeder andere auch. Ordnung und Vorbereitung aber
                auch vor allem Sauberkeit gehören daher zum festen Bestandteil einer guten Küche.
                Darüber hinaus sind gut organisierte Arbeitsabläufe und die richtige Vorbereitung
                der Zutaten entscheidend für ein effizientes und angenehmes Kocherlebnis.
            </p>
            <div className="md:flex gap-5">
                <img src={imgUrl} alt="Kitchen appliances" className="w-64 my-4" />
                <div className="pt-8">
                    <p>
                        Hinzu kommt die Tatsache, dass es mitunter auch im hohen Interesse eines
                        Koches oder einer Köchin liegt, immer ein gleichgutes Ergebnis zu erzielen.
                    </p>
                    <br />
                    <p>
                        Nicht nur in der französischen Küche, sondern auch an einer guten Bar gibt
                        es daher die Regel, "Mis en place", zu Deutsch alles an seinem Ort. Das
                        garantiert auch immer gleiche Arbeitsabläufe, welche dann letzlich auch zum
                        gleichguten Ergebnis führen soll(t)en.
                    </p>
                    <p>
                        Auch für Neulinge an der Bar oder der Küche hilft diese Philosopie eine
                        Einarbeitung in die Arbeitsabläufe schneller zu gestalten und umzusetzen.
                    </p>
                </div>
            </div>
            <Seperator margin="my-6 sm:my-8 md:my-10 lg:my-12" />
            <p>
                Die Philosophie von "Mis en place" ist somit nicht nur eine Frage der Organisation,
                sondern auch ein Schlüssel zu effizientem Arbeiten und konstant hoher Qualität in
                der Küche und an der Bar.
            </p>
            <br />
            <p>
                Als einzigen Nachteil könnte man an dieser Stelle ausführen, dass die strikte
                Einhaltung von "Mis en place" manchmal als einschränkend empfunden werden kann,
                insbesondere wenn spontane Kreativität oder Improvisation gefragt ist. In anderen
                Worten, man sollte sich die Flexibilität im Kopf stets bewahren und "auf Zack" sein.
            </p>
        </SidebarLeftLayout>
    );
}
