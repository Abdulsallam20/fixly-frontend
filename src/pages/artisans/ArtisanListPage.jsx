import { useState } from "react";
import ArtisanCard from "../../components/ArtisanCard";
import EmptyState from "../../components/EmptyState";
import ErrorMessage from "../../components/ErrorMessage";
import PageHeader from "../../components/PageHeader";
import Spinner from "../../components/Spinner";
import useArtisanProfiles from "../../hooks/useArtisanProfiles";
import { INPUT_CLASS, PROFESSIONS } from "../../utils/constants";
import { fullName } from "../../utils/formatters";

// Integrates GET /api/v1/artisan/profiles (public).
export default function ArtisanListPage() {
  const { artisans, loading, error, refetch } = useArtisanProfiles();
  const [search, setSearch] = useState("");
  const [profession, setProfession] = useState("");

  // The backend has no search/filter query parameters, so we filter
  // the already-downloaded list in the browser.
  const term = search.trim().toLowerCase();
  const visibleArtisans = artisans.filter(({ artisanProfile, personalInfo }) => {
    const matchesProfession = !profession || artisanProfile.profession === profession;
    const searchableText =
      `${fullName(personalInfo)} ${artisanProfile.profession} ${artisanProfile.professional_headline}`.toLowerCase();
    return matchesProfession && searchableText.includes(term);
  });

  return (
    <div>
      <PageHeader
        title="Find an artisan"
        subtitle="Browse verified plumbers, electricians, carpenters and more."
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_220px]">
        <input
          type="search"
          placeholder="Search by name, trade or headline..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className={INPUT_CLASS}
        />
        <select
          value={profession}
          onChange={(event) => setProfession(event.target.value)}
          className={INPUT_CLASS}
        >
          <option value="">All professions</option>
          {PROFESSIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {loading && <Spinner label="Loading artisans..." />}

      {!loading && error && <ErrorMessage message={error} onRetry={refetch} />}

      {!loading && !error && artisans.length === 0 && (
        <EmptyState
          title="No artisans yet"
          message="Artisan profiles will appear here once artisans create them."
        />
      )}

      {!loading && !error && artisans.length > 0 && visibleArtisans.length === 0 && (
        <EmptyState
          title="No matches"
          message="Try a different search or profession."
        />
      )}

      {!loading && !error && visibleArtisans.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleArtisans.map((artisan) => (
            <ArtisanCard key={artisan.artisanProfile._id} artisan={artisan} />
          ))}
        </div>
      )}
    </div>
  );
}
