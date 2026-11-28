// 하위 화면 제목 띠(검은 띠 + 가는 영문 + 굵은 한글 제목). 메뉴는 공통 헤더(site-header)에 있다
export const container = "mx-auto w-full max-w-[1440px] px-5 md:px-[76px]";

export function PageHeader({
  en,
  title,
  children,
  eyebrow,
}: {
  en: string;
  title: string;
  children?: React.ReactNode;
  /** 제목 위 작은 줄(예: 이동 경로) */
  eyebrow?: React.ReactNode;
}) {
  return (
    <header className="bg-foreground text-background">
      <div className={`${container} pt-10 pb-14 md:pt-14 md:pb-20`}>
        {eyebrow && <div className="mb-6 text-sm text-background/60">{eyebrow}</div>}
        <p className="text-5xl font-extralight tracking-tight md:text-7xl">{en}</p>
        <h1 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
        {children && <div className="mt-4 max-w-2xl leading-relaxed text-background/70">{children}</div>}
      </div>
    </header>
  );
}
