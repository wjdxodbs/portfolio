// 데이터에서 진행 중을 뜻하는 글자. 날짜가 아니라 <time>으로 감싸지 않는다
export const PRESENT = "현재";

type Month =
  | `0${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}`
  | `1${0 | 1 | 2}`;
type YearMonth = `20${number}.${Month}`;

// 이 문자열을 잘라 정렬하고 표시하므로, 월 자릿수나 구분 기호 같은 흔한 실수를 타입 검사에서 거른다.
// "2025.06.01"처럼 걸리지 않는 형식도 있다
export type PeriodText =
  | YearMonth
  | `${YearMonth} - ${YearMonth | typeof PRESENT}`;

/** 날짜 하나("2026.11")는 시작과 끝이 같은 기간으로 본다 */
export function splitPeriod(period: PeriodText) {
  const [start, end = start] = period.split(" - ");
  return { start, end };
}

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
