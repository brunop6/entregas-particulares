import { Pipe, PipeTransform } from '@angular/core';
import { packagesLabel } from '../utils/format';

@Pipe({ name: 'packages' })
export class PackagesPipe implements PipeTransform {
  transform(quantity: number): string {
    return packagesLabel(quantity);
  }
}
