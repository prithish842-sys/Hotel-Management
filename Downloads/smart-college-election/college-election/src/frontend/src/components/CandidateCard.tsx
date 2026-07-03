import type { Candidate } from "@/types/election";
import { Check } from "lucide-react";
import { memo, useState } from "react";

interface CandidateCardProps {
  candidate: Candidate;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export const CandidateCard = memo(function CandidateCard({
  candidate,
  isSelected,
  onSelect,
}: CandidateCardProps) {
  const candidateId = candidate?.id ?? "";
  const candidateName = candidate?.name ?? "Candidate";
  const candidateDescription = candidate?.description ?? "";
  const candidateImageUrl = candidate?.imageUrl ?? "";
  const [failedImageUrl, setFailedImageUrl] = useState("");
  const candidateInitials = candidateName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  const shouldShowImage =
    Boolean(candidateImageUrl) && failedImageUrl !== candidateImageUrl;

  return (
    <button
      type="button"
      data-ocid="candidate.card"
      onClick={() => {
        if (candidateId) onSelect(candidateId);
      }}
      aria-pressed={isSelected}
      aria-label={`${isSelected ? "Selected: " : "Select "}${candidateName}`}
      className={`group relative flex h-full min-h-[254px] w-full min-w-0 cursor-pointer appearance-none flex-col items-center justify-between overflow-hidden rounded-2xl border bg-white p-5 text-center transition duration-300 ease-in-out hover:scale-[1.02] hover:bg-[#fdfdfd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
        isSelected
          ? "border-blue-500"
          : "border-slate-200 hover:border-blue-200"
      }`}
      style={{
        boxShadow: isSelected
          ? "rgba(37, 99, 235, 0.25) 0px 6px 12px -2px, rgba(37, 99, 235, 0.3) 0px 3px 7px -3px"
          : "rgba(50, 50, 93, 0.25) 0px 6px 12px -2px, rgba(0, 0, 0, 0.3) 0px 3px 7px -3px",
      }}
      onMouseEnter={(event) => {
        event.currentTarget.style.boxShadow =
          "rgba(0, 0, 0, 0.09) 0px 2px 1px, rgba(0, 0, 0, 0.09) 0px 4px 2px, rgba(0, 0, 0, 0.09) 0px 8px 4px, rgba(0, 0, 0, 0.09) 0px 16px 8px, rgba(0, 0, 0, 0.09) 0px 32px 16px";
      }}
      onMouseLeave={(event) => {
        event.currentTarget.style.boxShadow = isSelected
          ? "rgba(37, 99, 235, 0.25) 0px 6px 12px -2px, rgba(37, 99, 235, 0.3) 0px 3px 7px -3px"
          : "rgba(50, 50, 93, 0.25) 0px 6px 12px -2px, rgba(0, 0, 0, 0.3) 0px 3px 7px -3px";
      }}
    >
      {isSelected && (
        <span className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/25">
          <Check size={15} strokeWidth={3} aria-hidden="true" />
        </span>
      )}

      {shouldShowImage ? (
        <img
          src={candidateImageUrl}
          alt={candidateName}
          width={112}
          height={112}
          loading="lazy"
          decoding="async"
          onError={() => {
            setFailedImageUrl(candidateImageUrl);
          }}
          className="mx-auto mt-1 h-28 w-28 shrink-0 rounded-lg bg-blue-50 object-cover"
          draggable={false}
        />
      ) : (
        <span className="mx-auto mt-1 flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-blue-50 font-display text-2xl font-bold text-blue-700">
          {candidateInitials || "?"}
        </span>
      )}

      <span className="mt-4 block min-h-0 w-full flex-1">
        <span className="line-clamp-2 font-display text-[clamp(1rem,1.25vw,1.2rem)] font-bold leading-tight text-slate-950">
          {candidateName}
        </span>
        <span className="mx-auto mt-2 block line-clamp-3 max-w-[16rem] text-sm leading-5 text-gray-700">
          {candidateDescription}
        </span>
      </span>

      <span
        data-ocid="candidate.select_button"
        aria-hidden="true"
        className={`mt-4 flex min-h-11 w-full items-center justify-center rounded-xl px-4 text-sm font-bold tracking-wide text-white shadow-lg transition ${
          isSelected
            ? "bg-blue-700 shadow-blue-700/25"
            : "bg-blue-600 shadow-blue-600/25 hover:bg-blue-700"
        }`}
      >
        {isSelected ? "Voted" : "Vote"}
      </span>
    </button>
  );
});
