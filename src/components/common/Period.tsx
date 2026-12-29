import { PRESENT, splitPeriod } from "@/utils/period";
import type { PeriodText } from "@/utils/period";

const toDateTime = (date: string) => date.replace(".", "-");

interface PeriodProps {
  period: PeriodText;
  className?: string;
}

// 데이터의 " - "를 화면에는 "—"로 표시.
// 시작과 끝이 같은 달이면 한 번만 쓴다
export default function Period({ period, className }: PeriodProps) {
  const { start, end } = splitPeriod(period);
  if (end === start) {
    return (
      <time className={className} dateTime={toDateTime(start)}>
        {start}
      </time>
    );
  }
  return (
    <span className={className}>
      <time dateTime={toDateTime(start)}>{start}</time>
      {" — "}
      {end === PRESENT ? (
        end
      ) : (
        <time dateTime={toDateTime(end)}>{end}</time>
      )}
    </span>
  );
}
