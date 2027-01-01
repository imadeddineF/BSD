import type { Picture } from "../../lib/load-picture";

export function PictureStrip({ pictures }: { pictures: Picture[] }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {pictures.map(({ fileName, url }, index) => (
        <li key={index}>
          <img
            src={url}
            alt={fileName}
            title={fileName}
            className="size-14 rounded-md border border-line object-cover"
          />
        </li>
      ))}
    </ul>
  );
}
