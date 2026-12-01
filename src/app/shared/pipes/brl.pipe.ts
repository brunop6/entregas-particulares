import { Pipe, PipeTransform } from '@angular/core';
import { formatBrl } from '../utils/format';

@Pipe({ name: 'brl' })
export class BrlPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return formatBrl(value);
  }
}
