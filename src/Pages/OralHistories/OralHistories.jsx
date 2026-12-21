import { useState, useEffect, useMemo } from 'react'
import oral_histories_bannerpic from './res/oral_histories_bannerpic.png';
import oral_histories_button from "../../assets/res/button-oral-histories.png";
import bible_women from './res/bible_women.png'
import pro_plan_progress from './res/pro_plan_progress.png'

import { Banner } from "../../Components/Banner";
import { Stack } from "../../Components/Stack";
import { Typography } from "../../Components/Typography"
import Card from './components/Card'
import { Pagination } from '../ResearchingNWC/Components/Pagination';
import { Search } from '../../Components/SearchBox/Search';
import { StateSelect } from '../../Components/StateSelect/StateSelect';
import stateTerritories from '../../assets/stateTerritories.json';

//import explore oral history resources
import da_icon from './res/explore/Delegates & Alternates - Nametag.png'
import dal_icon from './res/explore/Delegates at Large - US Map.png'
import exhibitor_icon from './res/explore/Exhibitors - Booth.png'
import dignitaries_icon from './res/explore/International Dignitaries - Globe.png' 
import journalist_icon from './res/explore/Journalists - Newspaper.png'
import commissioners_icon from './res/explore/National Commissioners - Gavel.png'
import speakers_icon from './res/explore/Notable Speakers - Microphone.png'
import observers_icon from './res/explore/Observers - Binoculars.png'
import staff_icon from './res/explore/Paid Staff Members - Clipboard.png'
import torch_icon from './res/explore/Torch Relay Runners - Shoes.png'
import volunteers_icon from './res/explore/Volunteers - Helping Hands.png'
import DaBlob from './res/explore/Delegates & Alternates Tab Blob.svg?react';
import DalBlob from './res/explore/Delegates at Large Tab Blob.svg?react';
import ExhibitorBlob from './res/explore/Exhibitors Tab Blob.svg?react';
import DignitariesBlob from './res/explore/International Dignitaries Tab blob.svg?react';
import JournalistBlob from './res/explore/Journalists Tab Blob.svg?react';
import CommissionersBlob from './res/explore/National Commissioners Tab Blob.svg?react';
import SpeakersBlob from './res/explore/Notable Speakers Tab Blob.svg?react';
import ObserversBlob from './res/explore/Observers Tab Blob.svg?react';
import StaffBlob from './res/explore/Paid Staff Members Tab Blob.svg?react';
import TorchBlob from './res/explore/Torch Relay Runners Tab Blob.svg?react';
import VolunteersBlob from './res/explore/Volunteers Tab Blob.svg?react';
import Border1 from './res/explore/Border 1.svg';
import Border2 from './res/explore/Border 2.svg';
import Border3 from './res/explore/Border 3.svg';
import Border4 from './res/explore/Border 4.svg';
import Border5 from './res/explore/Border 5.svg';
import Border6 from './res/explore/Border 6.svg';
import Blob1 from './res/explore/Blob 1.svg?react';
import Blob2 from './res/explore/Blob 2.svg?react';
import Blob3 from './res/explore/Blob 3.svg?react';
import Blob4 from './res/explore/Blob 4.svg?react';
import Blob6 from './res/explore/Blob 6.svg?react';
import Blob7 from './res/explore/Blob 7.svg?react';
import Blob8 from './res/explore/Blob 8.svg?react';
import Blob9 from './res/explore/Blob 9.svg?react';
import Blob10 from './res/explore/Blob 10.svg?react';
import Blob11 from './res/explore/Blob 11.svg?react';

const tabs = [
    { name: "DELEGATES & ALTERNATES", icon: da_icon, Blob: DaBlob, activeColor: "#B32525", roles: ["Delegate", "Alternate"] },
    { name: "DELEGATES AT LARGE", icon: dal_icon, Blob: DalBlob, activeColor: "#00779D", roles: ["Delegate-at-Large"] },
    { name: "EXHIBITORS", icon: exhibitor_icon, Blob: ExhibitorBlob, activeColor: "#FFD048", roles: ["Exhibitor"] },
    { name: "INTERNATIONAL DIGNITARIES", icon: dignitaries_icon, Blob: DignitariesBlob, activeColor: "#615FBF", roles: ["International Dignitary"] },
    { name: "JOURNALISTS", icon: journalist_icon, Blob: JournalistBlob, activeColor: "#CB4E28", roles: ["Journalist"] },
    { name: "NATIONAL COMMISSIONERS", icon: commissioners_icon, Blob: CommissionersBlob, activeColor: "#9FC6DF", roles: ["Carter National Commissioner", "Ford National Commissioner"] },
    { name: "NOTABLE SPEAKERS", icon: speakers_icon, Blob: SpeakersBlob, activeColor: "#B32525", roles: ["Notable Speaker"] },
    { name: "OBSERVERS", icon: observers_icon, Blob: ObserversBlob, activeColor: "#00779D", roles: ["Official Observer"] },
    { name: "PAID STAFF MEMBERS", icon: staff_icon, Blob: StaffBlob, activeColor: "#FFD046", roles: ["Paid Staff Member"] },
    { name: "TORCH RELAY RUNNERS", icon: torch_icon, Blob: TorchBlob, activeColor: "#615FBF", roles: ["Torch Relay Runner"] },
    { name: "VOLUNTEERS", icon: volunteers_icon, Blob: VolunteersBlob, activeColor: "#CB4E28", roles: ["Volunteer"] },
];

const borders = [Border1, Border2, Border3, Border4, Border5, Border6];
const blobs = [Blob1, Blob2, Blob3, Blob4, Blob6, Blob7, Blob8, Blob9, Blob10, Blob11];
const stateCodes = Object.values(stateTerritories).map((state) => state.stateCode);

const normalize = (value) => typeof value === "string" ? value.trim().toLowerCase() : "";

const getMatchingTab = (personRole, targetTab) => {
    const personRoles = personRole?.split(",").map(normalize).filter(Boolean) ?? [];
    const tabsToMatch = targetTab ? [targetTab] : tabs;

    return tabsToMatch.find((tab) =>
        tab.roles.some((tabRole) =>
            personRoles.some((role) =>
                role.includes(normalize(tabRole)) ||
                normalize(tabRole).includes(role)
            )
        )
    );
};

function OralHistories() {
    const [content, setContent] = useState({
        bannerText: '',
        imgCredit: '',
        exploreText: '',
    });
    const [activeTab, setActiveTab] = useState('All');
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedStates, setSelectedStates] = useState([]);
    const [people, setPeople] = useState([]);
    const [peopleStatus, setPeopleStatus] = useState("loading");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    useEffect(() => {
        const controller = new AbortController();

        async function fetchPeople() {
            try {
                const response = await fetch(
                    `${import.meta.env.VITE_API_URL}/api/content-discover-stories?populate=*`,
                    { signal: controller.signal }
                );
                if (!response.ok) {
                    throw new Error(`Discover stories request failed (${response.status})`);
                }

                const result = await response.json();
                if (!Array.isArray(result.data)) {
                    throw new Error("Discover stories response did not contain a data array");
                }

                setPeople(result.data.map((person) => {
                    const attributes = person.attributes ?? {};
                    return {
                        id: person.id,
                        name: attributes.name || [attributes.firstname, attributes.lastname].filter(Boolean).join(" "),
                        role: attributes.role ?? "",
                        state: attributes.state ?? "",
                        description: "Collection/Library/Repository Lorem ipsum dolor sit amet...Collection/Repository",
                        blobIndex: Math.floor(Math.random() * blobs.length),
                    };
                }));
                setPeopleStatus("loaded");
            } catch (error) {
                if (error.name !== "AbortError") {
                    setPeopleStatus("error");
                    console.error("Unable to load oral history participants:", error);
                }
            }
        }

        fetchPeople();
        return () => controller.abort();
    }, []);

    const filteredPeople = useMemo(() => {
        const selectedTab = tabs.find((tab) => tab.name === activeTab);
        const query = normalize(searchTerm);

        return people.filter((person) => {
            const matchesTab = !selectedTab || getMatchingTab(person.role, selectedTab) === selectedTab;
            const matchesSearch = !query || normalize(person.name).includes(query);
            const matchesState = selectedStates.length === 0 || selectedStates.some(
                (state) => normalize(state.value) === normalize(person.state) ||
                    normalize(state.label) === normalize(person.state)
            );
            return matchesTab && matchesSearch && matchesState;
        });
    }, [activeTab, people, searchTerm, selectedStates]);

    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab, searchTerm, selectedStates]);

    const offset = (currentPage - 1) * itemsPerPage;

    const currentItems = filteredPeople.slice(offset, offset + itemsPerPage);

    const pageCount = Math.ceil(filteredPeople.length / itemsPerPage);

    const handlePageClick = ({ selected }) => {
        setCurrentPage(selected + 1);
    };

    const handleTabClick = (tabName) => {
        setActiveTab(tabName);
    };

    const handleStateSelect = (states) => {
        setSelectedStates(states ?? []);
    };

    const selectedTab = tabs.find((tab) => tab.name === activeTab);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchPageContent() {
            try {
                const response = await fetch(
                    `${import.meta.env.VITE_API_URL}/api/content-oral-history?populate=*`,
                    { signal: controller.signal }
                );
                if (!response.ok) {
                    throw new Error(`Oral history page content request failed (${response.status})`);
                }

                const result = await response.json();
                const attributes = result.data?.attributes;
                if (!attributes) {
                    throw new Error("Oral history response did not contain page content");
                }

                setContent({
                    bannerText: attributes.BannerText ?? "",
                    imgCredit: attributes.BannerImage_Credit ?? "",
                    exploreText: attributes.ExploreText ?? "",
                });
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Unable to load oral history page content:", error);
                }
            }
        }

        fetchPageContent();
        return () => controller.abort();
    }, []);

    return (
        <main className="oral-histories-page">
        <Stack direction='column' spacing={10}>
            {/* BANNER */}
            <Banner
                imgLeft={oral_histories_button}
                text={content.bannerText}
                imgRight={oral_histories_bannerpic}
                imgCredit={content.imgCredit}
            />
            {/* EXPLORE ORAL HISTORIES */}
            <Stack direction='column' gap={4} margin={'5% 5% 5% 5%'} className="OralHistories_NWC_container">
                <Stack direction='row' className='item'>
                    <div className="item-right">
                        <Typography type="heading-2" paddingLR={0} paddingTB={0} fontSize={64}>Explore Oral Histories</Typography>
                        <Typography type="paragraph-2" paddingLR={0} fontSize={18}>{content.exploreText}</Typography>
                    </div>
                </Stack>
            </Stack>
            <section className="tab-container" aria-label="Explore oral history participants">
                {/* Top-Left "All" Button */}
                    <button
                        type="button"
                        className={`tab-button all-tab ${activeTab === 'All' ? 'active' : ''}`}
                        onClick={() => handleTabClick('All')}
                        aria-pressed={activeTab === 'All'}
                    >
                        All
                    </button>
            {/* Left Tabs */}
            <div className="tab-column left">
            {tabs.slice(0, 6).map((tab) => (
                <button
                type="button"
                key={tab.name}
                className={`tab-button left-tab ${activeTab === tab.name ? 'active' : ''}`}
                onClick={() => handleTabClick(tab.name)}
                aria-pressed={activeTab === tab.name}
                style={{ '--tab-accent': tab.activeColor }}
                >
                <div className="tab-icon-wrapper" aria-hidden="true">

                    <tab.Blob
                    className="tab-blob"
                    fill={activeTab === tab.name ? tab.activeColor : "none"}
                    />

                    <img
                    src={tab.icon}
                    alt=""
                    className="tab-icon"
                    />
                </div>

                <span className="tab-text">{tab.name}</span>
                </button>
            ))}
            </div>


            {/* Right Tabs */}
            <div className="tab-column right">
            {tabs.slice(6).map((tab) => (
                <button
                type="button"
                key={tab.name}
                className={`tab-button right-tab ${activeTab === tab.name ? 'active' : ''}`}
                onClick={() => handleTabClick(tab.name)}
                aria-pressed={activeTab === tab.name}
                style={{ '--tab-accent': tab.activeColor }}
                >
                <div className="tab-icon-wrapper" aria-hidden="true">

                    <tab.Blob
                    className="tab-blob"
                    fill={activeTab === tab.name ? tab.activeColor : "none"}
                    />

                    <img
                    src={tab.icon}
                    alt=""
                    className="tab-icon"
                    />
                </div>

                <span className="tab-text">{tab.name}</span>
                </button>
            ))}
            </div>


            <div className="card-grid-container">
                <div className="search-select-container oral-histories-controls">
                    <div className="oral-histories-search">
                        <span className="oral-histories-search-icon" aria-hidden="true" />
                        <Search
                            placeholder="Search by Name"
                            value={searchTerm}
                            onSearch={setSearchTerm}
                        />
                    </div>
                    <div className="oral-histories-state-filter">
                        <label className="oral-histories-filter-label" htmlFor="oral-histories-state-select">
                            Filter by:
                        </label>
                        <StateSelect
                            css="oral-histories-state-select"
                            inputId="oral-histories-state-select"
                            states={stateCodes}
                            selectedOptions={selectedStates}
                            onSelect={handleStateSelect}
                            ariaLabel="Filter by state or territory"
                        />
                    </div>
                </div>
                <div className="card-grid">
                    {peopleStatus === "loading" ? (
                        <p className="no-oral-history-results">Loading participants...</p>
                    ) : peopleStatus === "error" ? (
                        <p className="no-oral-history-results">Participants could not be loaded.</p>
                    ) : currentItems.length > 0 ? currentItems.map((person, index) => {
                        const matchingTab = getMatchingTab(person.role, selectedTab) ?? getMatchingTab(person.role);
                        const cardTab = selectedTab ?? matchingTab;

                        return (
                            <Card
                                key={person.id}
                                name={person.name}
                                description={person.description}
                                blob={blobs[person.blobIndex]}
                                blobColor={cardTab?.activeColor ?? "#B32525"}
                                icon={cardTab?.icon}
                                borderImage={borders[index % borders.length]}
                            />
                        );
                    }) : (
                        <p className="no-oral-history-results">No participants found.</p>
                    )}
            </div>
            <div className="oral-histories-pagination">
                <Pagination
                    key={`${activeTab}:${searchTerm}:${selectedStates.map((state) => state.value).join(',')}`}
                    pageCount={pageCount}
                    handlePageClick={handlePageClick}
                />
            </div>
            </div>
            </section>

            <div className="AdvancedSearch_border" />

            {/* BANNER 2 */}
            <Stack direction='column' margin={'5% 0 0 0'} className="OralHistories_Voice_container">
                <div className="centered-text">
                    <Typography color="primary.dark.turquoise" type="heading-1">Listening to <br /> every voice</Typography>
                </div>
                    <Stack direction='row' className='item'>
                        <div className="item-left">
                            <img src={bible_women} alt="Women gathered at the 1977 National Women's Conference" />
                        </div>
                        <div className="item-right">
                            <img src={pro_plan_progress} alt="Women working together at the 1977 National Women's Conference" />
                            <p>Photos by {content.imgCredit}</p>
                        </div>
                    </Stack>
            </Stack>
        </Stack>
        </main>
    );
}

export default OralHistories;