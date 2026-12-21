import './Card.scss';

export default function Card({ name, description, blob: Blob, blobColor, icon, borderImage }) {
  return (
    <article className="card-wrapper">
      {borderImage && <img src={borderImage} alt="" className="card-border" />}
      <div className="card">
        <div className="card-content">
          <div className="card-header">
            <h3 className="card-name">{name}</h3>
            <div className="card-code" style={{ color: blobColor }}>SS-77</div>
          </div>
          <div className="card-profile">
            {Blob && (
              <Blob
                className="card-blob"
                style={{ color: blobColor }}
                aria-hidden="true"
              />
            )}
            {icon && <img src={icon} alt="" className="card-icon" />}
          </div>
          <div className="card-description">{description}</div>
        </div>
      </div>
    </article>
  );
}
