import type { Sequence } from "./sequence-data";
import "./sequence-thumbnail.css";

/** Shared lesson thumbnail collage for sequence rows and their detail preview. */
export function SequenceThumbnail({ sequence, layout = "row" }: { sequence: Pick<Sequence, "title" | "lessonCount" | "thumbnails">; layout?: "row" | "preview" }) {
  const arrangement = sequence.thumbnails.length === 1 ? "single" : sequence.lessonCount > 3 ? "many" : "three";
  return <div className={`lesson-sequence-thumbnails lesson-sequence-thumbnails--${arrangement} lesson-sequence-thumbnails--${layout}`} role="img" aria-label={`Lesson thumbnails for ${sequence.title}: ${sequence.lessonCount} lesson plans`}>
    {sequence.thumbnails.map((thumbnail, index) => <img key={`${thumbnail}-${index}`} src={`/lesson-plans/${thumbnail}`} alt="" aria-hidden="true" />)}
    {sequence.lessonCount > 3 && sequence.thumbnails.length >= 3 && <span aria-hidden="true">+{sequence.lessonCount - 3}</span>}
  </div>;
}
