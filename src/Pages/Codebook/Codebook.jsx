import { useMemo, useState } from "react";
import fields from "./codebookFields.json";
import "./Codebook.css";

const designs = [
  { id: "guide", number: "01", title: "Field guide" },
  { id: "table", number: "02", title: "Research table" },
  { id: "cards", number: "03", title: "Archive cards" },
];

const categories = [
  "All categories",
  ...new Set(fields.map((field) => field.tab_category)),
];

function Visibility({ isPublic }) {
  return (
    <span className={`codebook-visibility ${isPublic ? "" : "is-internal"}`}>
      <span aria-hidden="true" />
      {isPublic ? "Public" : "Team only"}
    </span>
  );
}

function FieldDetails({ field }) {
  return (
    <div className="codebook-detail-grid">
      <div className="codebook-detail codebook-detail--wide">
        <span>Definition</span>
        <p>{field.definition}</p>
      </div>
      <div className="codebook-detail">
        <span>Allowed values</span>
        <p>{field.allowed_values}</p>
      </div>
      <div className="codebook-detail">
        <span>Data entry rules</span>
        <p>{field.data_entry_rules}</p>
      </div>
      <div className="codebook-detail codebook-detail--wide">
        <span>Primary sources</span>
        <p>{field.primary_sources}</p>
      </div>
    </div>
  );
}

function Codebook() {
  const [design, setDesign] = useState("guide");
  const [category, setCategory] = useState("All categories");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(fields[0].variable_name);

  const visibleFields = useMemo(() => {
    const query = search.trim().toLowerCase();
    return fields.filter((field) => {
      const matchesCategory =
        category === "All categories" || field.tab_category === category;
      const matchesSearch =
        !query ||
        Object.values(field).some((value) =>
          String(value).toLowerCase().includes(query),
        );
      return matchesCategory && matchesSearch;
    });
  }, [category, search]);

  const selectedField =
    visibleFields.find((field) => field.variable_name === selectedId) ||
    visibleFields[0];

  const selectCategory = (nextCategory) => {
    setCategory(nextCategory);
    const firstMatch = fields.find(
      (field) =>
        nextCategory === "All categories" ||
        field.tab_category === nextCategory,
    );
    if (firstMatch) setSelectedId(firstMatch.variable_name);
  };

  return (
    <main className="codebook-page">
      <header className="codebook-hero">
        <div className="codebook-hero-inner">
          <p className="codebook-eyebrow">SHARING STORIES · 1977</p>
          <div className="codebook-hero-copy">
            <div>
              <h1>Codebook</h1>
              <p>
                A field guide to the people, places, and ideas in the National
                Women’s Conference collection.
              </p>
            </div>
            <div className="codebook-hero-note">
              <span>DESIGN EXPLORATIONS</span>
              <span>Three ways into the data</span>
            </div>
          </div>
          <div className="codebook-hero-rule">
            <span>DATA DICTIONARY</span>
            <span>1977 — PRESENT</span>
          </div>
        </div>
      </header>

      <section className="codebook-workspace" aria-label="Codebook design previews">
        <div className="codebook-intro">
          <div>
            <p className="codebook-section-kicker">EXPLORE THE COLLECTION</p>
            <h2>Choose a reading experience</h2>
          </div>
          <p>
            Browse all {fields.length} fields across {categories.length - 1}{" "}
            categories from the codebook collection.
          </p>
        </div>

        <div className="codebook-design-switcher" role="tablist" aria-label="Design options">
          {designs.map((option) => (
            <button
              key={option.id}
              className={`codebook-design-option ${
                design === option.id ? "is-active" : ""
              }`}
              type="button"
              role="tab"
              aria-selected={design === option.id}
              onClick={() => setDesign(option.id)}
            >
              <span>{option.number}</span>
              {option.title}
              <span className="codebook-option-arrow" aria-hidden="true">
                ↗
              </span>
            </button>
          ))}
        </div>

        <div className="codebook-browser">
          <div className="codebook-browser-top">
            <div>
              <p className="codebook-section-kicker">COLLECTION PREVIEW</p>
              <p className="codebook-result-count">
                {visibleFields.length}{" "}
                {visibleFields.length === 1 ? "FIELD" : "FIELDS"}
              </p>
            </div>
            <label className="codebook-search">
              <span aria-hidden="true">⌕</span>
              <span className="codebook-visually-hidden">Search fields</span>
              <input
                aria-label="Search fields"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search variables, definitions…"
              />
              <kbd>/</kbd>
            </label>
          </div>

          <div className="codebook-filter-row" aria-label="Filter by category">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                className={`codebook-category-chip ${
                  category === item ? "is-active" : ""
                }`}
                onClick={() => selectCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {visibleFields.length === 0 ? (
            <div className="codebook-empty">
              <span>NO MATCHING FIELDS</span>
              <p>Try another search or choose a different category.</p>
            </div>
          ) : (
            <>
              {design === "guide" && (
                <div className="codebook-guide-layout">
                  <aside className="codebook-field-index" aria-label="Fields">
                    <p className="codebook-index-label">FIELD INDEX</p>
                    {visibleFields.map((field, index) => (
                      <button
                        type="button"
                        key={field.variable_name}
                        className={`codebook-index-item ${
                          selectedField.variable_name === field.variable_name
                            ? "is-active"
                            : ""
                        }`}
                        onClick={() => setSelectedId(field.variable_name)}
                      >
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <span>
                          <strong>{field.display_name}</strong>
                          <small>{field.variable_name}</small>
                        </span>
                      </button>
                    ))}
                  </aside>
                  <article className="codebook-field-guide">
                    <div className="codebook-field-meta">
                      <span>{selectedField.tab_category}</span>
                      <Visibility isPublic={selectedField.is_public} />
                    </div>
                    <p className="codebook-variable">
                      {selectedField.variable_name}
                    </p>
                    <h3>{selectedField.display_name}</h3>
                    <div className="codebook-type-line">
                      <span>DATA TYPE</span>
                      <strong>{selectedField.data_type}</strong>
                    </div>
                    <FieldDetails field={selectedField} />
                  </article>
                </div>
              )}

              {design === "table" && (
                <div className="codebook-table-layout">
                  <div className="codebook-table-scroll">
                    <table className="codebook-table">
                      <thead>
                        <tr>
                          <th scope="col">Variable</th>
                          <th scope="col">Display name</th>
                          <th scope="col">Category</th>
                          <th scope="col">Type</th>
                          <th scope="col">Access</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleFields.map((field) => (
                          <tr
                            key={field.variable_name}
                            className={
                              selectedField.variable_name === field.variable_name
                                ? "is-selected"
                                : ""
                            }
                          >
                            <td>
                              <button
                                type="button"
                                onClick={() => setSelectedId(field.variable_name)}
                              >
                                {field.variable_name}
                              </button>
                            </td>
                            <td>{field.display_name}</td>
                            <td>{field.tab_category}</td>
                            <td>
                              <span className="codebook-type-pill">
                                {field.data_type}
                              </span>
                            </td>
                            <td>
                              <Visibility isPublic={field.is_public} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <article className="codebook-table-definition">
                    <div>
                      <span>SELECTED FIELD</span>
                      <h3>{selectedField.display_name}</h3>
                    </div>
                    <p>{selectedField.definition}</p>
                    <span className="codebook-variable">
                      {selectedField.variable_name}
                    </span>
                  </article>
                </div>
              )}

              {design === "cards" && (
                <div className="codebook-card-grid">
                  {visibleFields.map((field, index) => (
                    <article className="codebook-archive-card" key={field.variable_name}>
                      <div className="codebook-card-topline">
                        <span>{String(index + 1).padStart(2, "0")} / FIELD</span>
                        <Visibility isPublic={field.is_public} />
                      </div>
                      <p className="codebook-variable">{field.variable_name}</p>
                      <h3>{field.display_name}</h3>
                      <p className="codebook-card-definition">{field.definition}</p>
                      <div className="codebook-card-footer">
                        <span>{field.tab_category}</span>
                        <span>{field.data_type}</span>
                      </div>
                      <details>
                        <summary>View values &amp; research notes</summary>
                        <FieldDetails field={field} />
                      </details>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
          <p className="codebook-preview-note">
            All fields from the seeded codebook collection, shown in a design preview.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Codebook;
