import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import {apiPaths} from '../../shared/api-paths';
import { CurrentUserService } from '../../shared/services/current-user/current-user.service';

@Injectable()
export class AuthService {
    httpOptions = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    };
    constructor(
        private http: HttpClient,
        private currentUser: CurrentUserService) { }

    /**
     * Submit login request to get user data
     * @return Observable
     */
    login(loginData: any): Observable<any> {

        return this.http.post(apiPaths.auth.login, {
            email: loginData.email,
            password: loginData.password
        }, this.httpOptions).pipe(
            map((userData: any) => {
                this.currentUser.setUserData(userData, loginData.rememberMe);
                return userData;
            })
        );
    }
}
