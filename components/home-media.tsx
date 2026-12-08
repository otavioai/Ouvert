import { Container } from "@/components/container";
import { homeMedia, videoEmbed } from "@/lib/media";

function Frame({ item }: { item: ReturnType<typeof homeMedia>[number] }) {
  if (item.kind === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={item.src}
        alt={item.title}
        className="aspect-video w-full object-cover"
      />
    );
  }

  const embed = videoEmbed(item.src);
  if (embed.type === "youtube" || embed.type === "vimeo") {
    return (
      <iframe
        src={embed.src}
        title={item.title}
        className="aspect-video w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return (
    <video
      src={embed.src}
      controls
      playsInline
      className="aspect-video w-full bg-black"
    >
      {item.title}
    </video>
  );
}

export function HomeMedia() {
  const items = homeMedia();
  if (items.length === 0) return null;

  return (
    <section className="border-b border-border" aria-labelledby="midia-heading">
      <Container className="py-16 sm:py-20">
        <p className="kicker text-signal">Mídia</p>
        <h2
          id="midia-heading"
          className="type-display mt-4 max-w-2xl text-3xl sm:text-4xl"
        >
          Imagens e vídeos.
        </h2>
        <ul className="mt-10 grid gap-8 lg:grid-cols-2">
          {items.map((item) => (
            <li key={item.id} className="border border-border bg-card">
              <Frame item={item} />
              <div className="px-5 py-5">
                <h3 className="text-lg font-medium tracking-[-0.02em]">
                  {item.title}
                </h3>
                {item.caption ? (
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.caption}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
