
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({providedIn: 'root'})
export class NavigationService {

  router = inject(Router);

  goToHome(){
    this.router.navigate(['/']);
  }

  goToLogin(){
    this.router.navigate(['/auth/login']);
  }

  goToRegister(){
    this.router.navigate(['/auth/register']);
  }

  goToVerifYPasswordResetCode(){
    this.router.navigate(['/auth/verify-code']);
  }

  gotToForgotPassword(){
    this.router.navigate(['/auth/forgot-password']);
  }

  goToResetPassword(){
    this.router.navigate(['/auth/reset-password']);
  }

  goToCreateSimulatedProcess(){
    this.router.navigate(['/simulated-process/create']);
  }

  goToAllSimulatedProcess(){
    this.router.navigate(['/simulated-process/all']);
  }

  goToAllSystemProcesses(){
    return this.router.navigate(['/system-process/all']);
  }

  goToScheduler() {
    return this.router.navigate(['/scheduler']);
  }

  goToAlerts() {
    return this.router.navigate(['/alerts']);
  }

  goToMemory() {
    return this.router.navigate(['/memory']);
  }

  goToFileSystem() {
    return this.router.navigate(['/file-system']);
  }
}
