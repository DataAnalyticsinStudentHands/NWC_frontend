import Slider from 'react-slick';
import InfoVideo from '../../../Components/Avalon/InfoVideo';
import './Carousel.scss';
import LeftButtonIcon from '../../../Components/Pagination/res/leftbutton.svg';
import RightButtonIcon from '../../../Components/Pagination/res/rightbutton.svg';
import videoPlaceholder from '../res/video_placeholder.png';

const NextArrow = ({ className, style, onClick }) => (
  <button
    type="button"
    className={className}
    style={{ ...style, cursor: 'pointer' }}
    onClick={onClick}
    aria-label="Next video"
  >
    <img src={RightButtonIcon} alt="" />
  </button>
);

const PreviousArrow = ({ className, style, onClick }) => (
  <button
    type="button"
    className={className}
    style={{ ...style, cursor: 'pointer' }}
    onClick={onClick}
    aria-label="Previous video"
  >
    <img src={LeftButtonIcon} alt="" />
  </button>
);

const normalizeVideoUrl = (url) => {
  if (typeof url !== 'string' || !url) return videoPlaceholder;
  return url.replace('watch?v=', 'embed/').split('&')[0];
};

const Carousel = ({ videos = [] }) => {
  const featuredVideos = (Array.isArray(videos) ? videos : [])
    .filter((video) => video?.[5] === 'true' || video?.[5] === true)
    .map((video) => ({
      key: video[0] ?? video[2] ?? video[7],
      src: video[2]?.includes('data:image')
        ? normalizeVideoUrl(video[7])
        : normalizeVideoUrl(video[2]),
    }));

  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    nextArrow: <NextArrow />,
    prevArrow: <PreviousArrow />,
  };

  return (
    <div className="carousel-wrapper">
      <Slider {...settings}>
        {featuredVideos.length === 0 ? (
          <InfoVideo src={videoPlaceholder} />
        ) : (
          featuredVideos.map((video, index) => (
            <InfoVideo src={video.src} key={video.key ?? index} />
          ))
        )}
      </Slider>
    </div>
  );
};

export default Carousel;
