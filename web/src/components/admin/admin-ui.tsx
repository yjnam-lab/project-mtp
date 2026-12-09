// 운영 콘솔 공통 조각: 제목, 예시 배지, 빈 칸
export function AdminTitle({
  title,
  children,
  sample,
  sampleLabel,
}: {
  title: string;
  children?: React.ReactNode;
  sample?: boolean;
  /** 배지 문구(기본 "예시") */
  sampleLabel?: string;
}) {
  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
        {sample && <SampleBadge label={sampleLabel} />}
      </div>
      {children && <div className="mt-3 leading-relaxed text-muted-foreground">{children}</div>}
    </div>
  );
}

export function SampleBadge({ label = "예시" }: { label?: string }) {
  return (
    <span className="inline-flex h-6 items-center border border-foreground px-2 text-xs font-bold">{label}</span>
  );
}

/** 팀 자료가 들어올 자리 */
export function Slot({ title, owner, file, children }: { title: string; owner?: string; file?: string; children?: React.ReactNode }) {
  return (
    <div className="flex min-h-48 flex-col justify-between border border-dashed border-input bg-muted/40 p-6">
      <div>
        <p className="font-bold">{title}</p>
        {children && <div className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</div>}
      </div>
      <p className="mt-6 font-mono text-xs text-muted-foreground">
        {owner && <>담당: {owner} · </>}
        {file ?? "자료 대기"}
      </p>
    </div>
  );
}
