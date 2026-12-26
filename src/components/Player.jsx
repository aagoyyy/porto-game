import { useEffect, useRef } from "react";
import { readVideo } from "../lib/video";

// Switches on like an old television.
function Player({ video, close }) {
  const dialog = useRef(null);
  const { kind, src } = readVideo(video.url);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="player"
      aria-label={video.title}
      onClose={close}
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
    >
      <div>
        {kind === "file" ? (
          <video src={video.url} controls autoPlay playsInline />
        ) : kind === "embed" ? (
          <iframe
            src={src(0)}
            title={video.title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <a className="key" href={video.url} target="_blank" rel="noopener noreferrer">
            Open {video.title}
          </a>
        )}
      </div>
      <button type="button" className="key is-pink" onClick={() => dialog.current.close()}>
        Back to the game
      </button>
    </dialog>
  );
}

export default Player;
