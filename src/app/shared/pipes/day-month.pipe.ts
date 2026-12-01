import { Pipe, PipeTransform } from '@angular/core';
import { formatDayMonth } from '../utils/format';

@Pipe({ name: 'dayMonth' })
export class DayMonthPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    return formatDayMonth(value);
  }
}
