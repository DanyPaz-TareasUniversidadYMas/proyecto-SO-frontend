import { Component, inject } from '@angular/core';
import { RouterLinkActive, RouterOutlet } from '@angular/router';
import { NavigationService } from '../../../shared/services';

@Component({
  selector: 'app-home-layout',
  imports: [RouterOutlet],
  templateUrl: './home-layout.html',
})
export class HomeLayout {

  navigationService = inject(NavigationService);

}
