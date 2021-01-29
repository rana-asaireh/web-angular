import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '../../../../shared/api-paths';
import { map } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class EvaluationFormService {

    constructor(private http: HttpClient) { }

    // get all list
    getAll(filter: {}): Observable<any> {
        return this.http.get(`${apiPaths.admin.evaluationForm.getAll}`, { params: filter });
    }

    /**
     * get evaluation form item
     * @return Observable
     */
    getItem(id: string | null): Observable<any> {

        return this.http.get(apiPaths.admin.evaluationForm.getItem.replace('{id}', id as string)).pipe(
            map((data: any) => {
                return data;
            })
        );
    }

    /**
     * create new evaluation form
     * @return Observable
     */
    create(evaluationFormData: any): Observable<any> {

        return this.http.post(apiPaths.admin.evaluationForm.create, evaluationFormData).pipe(
            map((data: any) => {

                return data;
            })
        );
    }

    /**
     * update evaluation form
     * @return Observable
     */
    update(evaluationFormData: any, id: string | null): Observable<any> {

        return this.http.put(apiPaths.admin.evaluationForm.update.replace('{id}', id as string), evaluationFormData).pipe(
            map((data: any) => {

                return data;
            })
        );
    }

    delete(id: string): Observable<any> {
        return this.http.delete(apiPaths.admin.evaluationForm.delete.replace('{id}', id as string));
    }
}
