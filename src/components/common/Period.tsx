// 데이터에서 진행 중을 뜻하는 글자. 날짜가 아니라 <time>으로 감싸지 않는다
export const PRESENT = "현재";

const toDateTime = (date: string) => date.trim().replace(".", "-");

interface PeriodProps {
  period: string;
  className?: string;
}

// 데이터는 "YYYY.MM - YYYY.MM"(정렬이 이 형식에 의존), 화면에는 "—"로 표시.
// 시작과 끝이 같은 달이면 한 번만 쓴다
export default function Period({ period, className }: PeriodProps) {
  const [start, end] = period.split(" - ");
  if (!end || end === start) {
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
