import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '../../../shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class OrgStructureService {

  constructor(private http: HttpClient) { }

  /**
   * create new evaluation form
   * @return Observable
   */
  create(orgStructureFormData: any): Observable<any> {

    return this.http.post(apiPaths.admin.orgStructure.create, orgStructureFormData).pipe(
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

    return this.http.put(apiPaths.admin.orgStructure.update.replace('{id}', id as string), evaluationFormData).pipe(
        map((data: any) => {

          return data;
        })
    );
  }
}
