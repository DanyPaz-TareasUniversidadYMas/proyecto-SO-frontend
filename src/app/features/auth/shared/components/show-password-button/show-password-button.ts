import { Component, output, signal } from '@angular/core';
import { EyeOffIcon } from '../eye-off-icon/eye-off-icon';
import { EyeIcon } from '../eye-icon/eye-icon';

@Component({
  selector: 'show-password-button',
  imports: [EyeOffIcon, EyeIcon],
  templateUrl: './show-password-button.html',
})
export class ShowPasswordButton {

  emitShowPassword = output<boolean>();

  showPassword = signal<boolean>(false);

  showPasswordToggle(){
    this.showPassword() ? this.showPassword.set(false) : this.showPassword.set(true);

    this.emitShowPassword.emit(this.showPassword());
  }

}
