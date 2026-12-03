import { Component, effect, inject, signal } from '@angular/core';
import {AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms"
import { AuthService } from '../../services';
import { rxResource } from '@angular/core/rxjs-interop';
import { LoginDto } from '../../dtos';
import { EMPTY } from 'rxjs';
import { SuccessMessage } from '../../../../shared/components/success-message/success-message';
import { ErrorMessage } from '../../../../shared/components/error-message/error-message';
import { LeftSection } from './left-section/left-section';
import { EmailIcon } from '../../shared/components/email-icon/email-icon';
import { PasswordIcon } from '../../shared/components/password-icon/password-icon';
import { ShowPasswordButton } from '../../shared/components/show-password-button/show-password-button';
import { IsLoading } from '../../../../shared/components/is-loading/is-loading';
import { FormControlErrorHandler, getHttpErrorMessage } from '../../../../shared/helpers';
import { NavigationService } from '../../../../shared/services';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, SuccessMessage, ErrorMessage, LeftSection, EmailIcon, PasswordIcon, ShowPasswordButton, IsLoading],
  templateUrl: './login.html',
})
export class Login {

  constructor(){
    effect(()=>{
      if(this.loginRxResource.hasValue()){
        this.loginSuccessful.set(true);

        this.showMessageTimeout();
      }else if(this.loginRxResource.error() && this.loginButtonPressed()){

        const error = this.loginRxResource.error();

        this.errorMessage.set(getHttpErrorMessage(error));

        this.showMessageTimeout();
      }
    })
  }


  fb = inject(FormBuilder);
  authService = inject(AuthService);
  navigationService = inject(NavigationService);

  loginDto = signal<LoginDto | null>(null);
  loginButtonPressed = signal<boolean>(false);
  loginSuccessful = signal<boolean>(false);
  showMessage = signal<boolean>(false);
  errorMessage = signal<string>('');
  showPassword = signal<boolean>(false);
  remember = signal<boolean>(false);

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
    remember: [false]
  });

  loginRxResource = rxResource({
    params: ()=>({loginDto: this.loginDto(), remember: this.remember()}),
    stream: ({params})=>{
      if(!params.loginDto) return EMPTY;

      return this.authService.login(params.loginDto, params.remember);
    }
  });

  getErrorMessage(formControl: AbstractControl, formControlName: string){
    return FormControlErrorHandler.getErrorMessage(formControl, formControlName)
  }

  login(){
    if(this.loginForm.invalid) return this.loginForm.markAllAsTouched();

    const newLoginDto: LoginDto = {
      email: this.loginForm.get('email')?.value,
      password: this.loginForm.get('password')?.value,
    }

    this.remember.set(this.loginForm.get('remember')!.value);


    this.loginDto.set(newLoginDto);

    this.loginButtonPressed.set(true);

  }


  showMessageTimeout(){
    this.showMessage.set(true);


    setTimeout(() => {
      this.showMessage.set(false);
      this.loginButtonPressed.set(false);
      if(this.loginSuccessful()) this.navigationService.goToHome();
    }, 2500);
  }

}
