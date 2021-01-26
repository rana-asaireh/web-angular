import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '../../../../shared/api-paths';
import { map } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class EvaluationFormService {

    httpOptions = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    };
    constructor(
        private http: HttpClient) { }

    /**
     * create new evaluation form
     * @return Observable
     */
    create(evaluationFormData: any): Observable<any> {

        return this.http.post(apiPaths.admin.evaluationForm.create, evaluationFormData, this.httpOptions).pipe(
            map((data: any) => {

                return data;
            })
        );
    }

    get(id: any): Observable<any> {
        const url = (apiPaths.admin.evaluationForm.get + "").replace("{id}", id);
        return this.http.get(url).pipe(
            map((data: any) => {

                return data;
            })
        )
    }
}
