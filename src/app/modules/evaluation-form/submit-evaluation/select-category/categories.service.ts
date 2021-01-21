import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CurrentUserService } from '../../../../shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { apiPaths } from '../../../../shared/api-paths';
import { map } from 'rxjs/operators';
import { InputBase } from '../../../../shared/components/form-inputs/input-base';
import { Checkbox } from '../../../../shared/components/form-inputs/components/checkbox/checkbox';

@Injectable({
    providedIn: 'root'
})
export class CategoriesService {

    httpOptions = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    };
    constructor(private http: HttpClient) { }

    /**
     * get list of checkbox schema from categories
     * @return Observable
     */
    getCategories(): Observable<any> {

        return this.http.get(apiPaths.categories.getAll, this.httpOptions).pipe(
            map((categories: any) => {
                return categories.map ((item:any) => {
                    return new Checkbox({
                        key: item._id,
                        label: item.name,
                        value: false,
                        config: {
                            hideTopLabel: true,
                            isCard: true
                        }})
                })
            })
        );
    }
}

