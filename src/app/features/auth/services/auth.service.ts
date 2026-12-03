import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { LoginDto, AuthResponseDto, VerifyPasswordResetCodeDto, VerifyPasswordResetCodeResponse, ResetPasswordDto } from '../dtos';
import { interval, map, Observable, takeWhile, tap } from 'rxjs';
import { CreateUserDto } from '../../users/dtos';
import { StorageService } from '../../../shared/services';
import { VerificationCodeEntity } from '../entities';
import { User } from '../../users/entities';
import { JwtPayload } from '../interfaces';
import { jwtDecode } from 'jwt-decode';

@Injectable({ providedIn: 'root' })
export class AuthService {
  http = inject(HttpClient);
  storageService = inject(StorageService);

  baseUrl = environment.BASE_URL;

  private getPasswordResetExpiration(): number | null {
    const expiresAt = this.storageService.getItemFromSessionStorage('codeExpiresAt');

    if (!expiresAt) {
      return null;
    }

    return new Date(JSON.parse(expiresAt)).getTime();
  }

  getPasswordResetTimer(): Observable<string> {
    const expiresAt = this.getPasswordResetExpiration();

    if (!expiresAt) {
      return new Observable((subscriber) => {
        subscriber.next('00:00');
        subscriber.complete();
      });
    }

    return interval(1000).pipe(
      map(() => {
        const remaining = Math.max(expiresAt - Date.now(), 0);

        const totalSeconds = Math.floor(remaining / 1000);

        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;

        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      }),
      takeWhile((time) => time !== '00:00', true),
    );
  }

  getUserFromToken(): JwtPayload | null {
    const token =
      this.storageService.getItemFromLocalStorage('token') ??
      this.storageService.getItemFromSessionStorage('token');

    if (!token) {
      return null;
    }

    return jwtDecode<JwtPayload>(token);
  }

  login(loginDto: LoginDto, remember: boolean): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(`${this.baseUrl}/auth/login`, loginDto).pipe(
      tap((resp) => {
        if (remember) {
          this.storageService.saveToLocalStorage('token', resp.token);
        } else {
          this.storageService.saveToSessionStorage('token', resp.token);
        }
      }),
    );
  }

  register(createUserDto: CreateUserDto): Observable<AuthResponseDto> {
    return this.http
      .post<AuthResponseDto>(`${this.baseUrl}/auth/register`, createUserDto)
      .pipe(tap((resp) => this.storageService.saveToLocalStorage('token', resp.token)));
  }

  forgotPassword(email: string): Observable<VerificationCodeEntity> {
    return this.http
      .post<VerificationCodeEntity>(`${this.baseUrl}/auth/forgot-password`, { email })
      .pipe(
        tap((resp) =>
          this.storageService.saveToSessionStorage('codeExpiresAt', JSON.stringify(resp.expiresAt)),
        ),
      );
  }

  verifyPasswordResetCode(
    verifyPasswordResetCode: VerifyPasswordResetCodeDto,
  ): Observable<VerifyPasswordResetCodeResponse> {
    return this.http
      .post<VerifyPasswordResetCodeResponse>(
        `${this.baseUrl}/auth/verify-code`,
        verifyPasswordResetCode,
      )
      .pipe(
        tap((resp) => {
          this.storageService.saveToSessionStorage('passwordResetToken', resp.passwordResetToken);
        }),
      );
  }

  resetPassword(resetPasswordDto: ResetPasswordDto): Observable<User> {
    return this.http.post<User>(`${this.baseUrl}/auth/reset-password`, resetPasswordDto).pipe(
      tap((resp) => {
        this.storageService.removeItemFromSessionStorage('passwordResetToken');
        this.storageService.removeItemFromSessionStorage('codeExpiresAt');
      }),
    );
  }
}
