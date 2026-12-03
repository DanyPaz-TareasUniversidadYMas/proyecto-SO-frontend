
import { Component, inject } from '@angular/core';
import { NavigationService } from '../../../../../shared/services';

@Component({
  selector: 'process-header',
  imports: [],
  templateUrl: './process-header.html',
})
export class ProcessHeader {
  navigationService = inject(NavigationService);
}
