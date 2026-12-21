import { useState } from 'react';
import leftIcon from '../../ResearchingNWC/res/Left Button.svg';
import rightIcon from '../../ResearchingNWC/res/Right Button.svg';
import stateTerritories from '../../../assets/stateTerritories.json';
import { Pagination } from '../../../Components/Pagination/Pagination';
import { Search } from '../../../Components/SearchBox/Search';
import { StateSelect } from '../../../Components/StateSelect/StateSelect';
import DiscoverCard from '../../Discover/Components/DiscoverCard';

const participantsPerPage = 6;
const rolesPerPage = 5;
const participantColors = ['yellow', 'blue', 'red', 'teal'];
const stateCodes = Object.values(stateTerritories).map((state) => state.stateCode);

const words = (value) => value
  ?.toLowerCase()
  .replace(/[.,#!$%&;:{}=\-_`~()]/g, '')
  .split(/\s+/)
  .filter(Boolean) ?? [];

export const ParticipantsTable = ({ cards = [], roles = [] }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [optionsCurrentPage, setOptionsCurrentPage] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStates, setSelectedStates] = useState([]);
  const [filterValue, setFilterValue] = useState('');

  const filterWords = words(selectedOption);
  const appliedSearch = filterValue.trim().toLowerCase();
  const filteredParticipants = cards.filter((participant) => {
    const fullName = `${participant.firstname ?? ''} ${participant.lastname ?? ''}`.toLowerCase();
    const matchesName = !appliedSearch || fullName.includes(appliedSearch);
    const matchesState = selectedStates.length === 0 || selectedStates.some(
      (state) => state.value === participant.state || state.label === participant.state
    );
    const participantRole = words(participant.role);
    const matchesRole = filterWords.length === 0 || filterWords.every(
      (word) => participantRole.includes(word)
    );

    return matchesName && matchesState && matchesRole;
  });

  const pageCount = Math.ceil(filteredParticipants.length / participantsPerPage);
  const displayedParticipants = filteredParticipants.slice(
    currentPage * participantsPerPage,
    (currentPage + 1) * participantsPerPage
  );
  const roleStart = optionsCurrentPage * rolesPerPage;
  const visibleRoles = roles.slice(roleStart, roleStart + rolesPerPage);

  const resetPagination = () => setCurrentPage(0);
  const handlePageChange = ({ selected }) => setCurrentPage(selected);
  const handleSearch = () => {
    setFilterValue(searchTerm);
    resetPagination();
  };
  const handleReset = () => {
    setSearchTerm('');
    setFilterValue('');
    setSelectedStates([]);
    setSelectedOption(null);
    resetPagination();
  };
  const handleStateChange = (options) => {
    setSelectedStates(options ?? []);
    resetPagination();
  };
  const handleOptionClick = (option) => {
    setSelectedOption((current) => current === option ? null : option);
    resetPagination();
  };

  return (
    <section className="oral-history-participants">
      <div className="participant-role-filters">
        <button
          type="button"
          className="role-page-button"
          onClick={() => setOptionsCurrentPage((page) => Math.max(0, page - 1))}
          disabled={optionsCurrentPage === 0}
          aria-label="Previous participant roles"
        >
          <img src={leftIcon} alt="" />
        </button>
        {visibleRoles.map((role) => (
          <button
            type="button"
            key={role}
            className={`header-cell ${selectedOption === role ? 'bold' : ''}`}
            onClick={() => handleOptionClick(role)}
            aria-pressed={selectedOption === role}
          >
            {role}
          </button>
        ))}
        <button
          type="button"
          className="role-page-button"
          onClick={() => setOptionsCurrentPage((page) => page + 1)}
          disabled={roleStart + rolesPerPage >= roles.length}
          aria-label="Next participant roles"
        >
          <img src={rightIcon} alt="" />
        </button>
      </div>

      <div className="participants-table">
        <div className="search-row">
          <div className="search-cell state-filter">
            <p className="filter-text">Filter by:</p>
            <StateSelect
              css="oral_history_select"
              states={stateCodes}
              onSelect={handleStateChange}
              selectedOptions={selectedStates}
            />
          </div>
          <div className="search-cell participant-search">
            <Search
              placeholder="Search Participants by Name"
              value={searchTerm}
              onSearch={setSearchTerm}
            />
            <button type="button" className="button_reset" onClick={handleReset}>Reset</button>
            <button type="button" className="button_search" onClick={handleSearch}>Search</button>
          </div>
        </div>

        <div className="discoverCards">
          {displayedParticipants.length === 0 ? (
            <p className="no-results">No results found</p>
          ) : displayedParticipants.map((participant) => {
            const firstCharacter = participant.firstname?.charCodeAt(0) ?? 0;
            return (
              <DiscoverCard
                key={participant.id}
                color={participantColors[firstCharacter % participantColors.length]}
                href={`/discover/${participant.id}`}
                firstname={participant.firstname}
                lastname={participant.lastname}
                role={participant.role}
                state={participant.state}
                profilepic={participant.profilepic}
              />
            );
          })}
        </div>
      </div>

      <div className="participants-pagination">
        <Pagination pageCount={pageCount} handlePageClick={handlePageChange} />
      </div>
    </section>
  );
};
