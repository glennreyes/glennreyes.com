interface YouTubeProps {
  title: string;
  url: string;
}

export function YouTube({ title, url }: YouTubeProps) {
  const source = url.replace(
    'https://youtu.be/',
    'https://www.youtube-nocookie.com/embed/',
  );

  return (
    <iframe
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
      className="aspect-video w-full rounded-xl"
      loading="lazy"
      src={source}
      title={title}
    />
  );
}
