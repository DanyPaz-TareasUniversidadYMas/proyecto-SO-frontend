import { Component, effect, inject, signal } from '@angular/core';
import { LeftSection } from '../login/left-section/left-section';
import { EmailIcon } from '../../shared/components/email-icon/email-icon';
import { PasswordIcon } from '../../shared/components/password-icon/password-icon';
import { AuthService } from '../../services';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { rxResource } from '@angular/core/rxjs-interop';
import { CreateUserDto } from '../../../users/dtos';
import { EMPTY } from 'rxjs';
import { SuccessMessage } from '../../../../shared/components/success-message/success-message';
import { ErrorMessage } from '../../../../shared/components/error-message/error-message';
import { ShowPasswordButton } from '../../shared/components/show-password-button/show-password-button';
import { IsLoading } from '../../../../shared/components/is-loading/is-loading';
import { FormControlErrorHandler, getHttpErrorMessage } from '../../../../shared/helpers';
import { NavigationService } from '../../../../shared/services';
import { REGEX } from '../../../../shared/utils';

@Component({
  selector: 'app-register',
  imports: [LeftSection, EmailIcon, PasswordIcon, ReactiveFormsModule, SuccessMessage, ErrorMessage, ShowPasswordButton, IsLoading],
  templateUrl: './register.html',
})
export class Register {

  constructor(){
    effect(()=>{
      if(this.registerRxResource.hasValue()){

        this.registerSuccessful.set(true);

        this.showMessageTimeout();

      }else if(this.registerRxResource.error() && this.registerButtonPressed()){

        const error = this.registerRxResource.error();

        this.errorMessage.set(getHttpErrorMessage(error));

        this.showMessageTimeout();

      }
    })
  }

  authService = inject(AuthService);
  navigationService = inject(NavigationService);
  fb = inject(FormBuilder);

  createUserDto = signal<CreateUserDto | null>(null);
  registerSuccessful = signal<boolean>(false);
  showMessage = signal<boolean>(false);
  registerButtonPressed = signal<boolean>(false);
  errorMessage = signal<string>('');
  showPassword = signal<boolean>(false);


  registerForm: FormGroup = this.fb.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.pattern(REGEX.PASSWORD)]],
  });

  registerRxResource = rxResource({
    params: ()=>({createUserDto: this.createUserDto()}),
    stream: ({params}) => {
      if(!params.createUserDto) return EMPTY;

      return this.authService.register(params.createUserDto);
    }

  });

  register(){
    if(this.registerForm.invalid) return this.registerForm.markAllAsTouched();

    const newCreateUserDto: CreateUserDto ={
      name: this.registerForm.get('name')?.value,
      email: this.registerForm.get('email')?.value,
      password: this.registerForm.get('password')?.value,
    }

    this.createUserDto.set(newCreateUserDto);

    this.registerButtonPressed.set(true);
  }

  showMessageTimeout(){
    this.showMessage.set(true);
    setTimeout(() => {
      this.showMessage.set(false);

      this.registerButtonPressed.set(false);

      if(this.registerSuccessful()) this.navigationService.goToHome();

    }, 2500);
  }

  getFormControlError(formControl: AbstractControl, formControlName: string){
    return FormControlErrorHandler.getErrorMessage(formControl, formControlName);
  }

}
