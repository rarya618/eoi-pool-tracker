import Icon from "./Icon";

export default function SourceNote({ sample = false, className = "" }: { sample?: boolean; className?: string }) {
  return (
    <div className={`flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm ${className}`}>
      <Icon name="info" className="text-[18px]" />
      <span>
        Source: Department of Home Affairs SkillSelect
        {sample ? " — figures shown are an illustrative sample dataset" : ""}
      </span>
    </div>
  );
}
