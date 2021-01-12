import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import {apiPaths} from '../../shared/api-paths';

@Injectable()
export class AuthService {
  httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  };
  constructor(private http: HttpClient,) { }

  login(loginData: any): Observable<any> {
    console.log(loginData)
    return this.http.post(apiPaths.auth.login, {
      email: loginData.email,
      password: loginData.password
    }, this.httpOptions).pipe(
        map((data: any) => {
          if (data && data.token) {
            // this.tokenService.saveToken(data.token);
            // this.userService.setUserData(data);
            console.log(data);
            return data;
          }
        })
    );
  }
}
