/** December 1 to January 31, in the visitor's local time. */
export function isHolidaySeason(date: Date): boolean {
  const month = date.getMonth();
  return month === 11 || month === 0;
}
