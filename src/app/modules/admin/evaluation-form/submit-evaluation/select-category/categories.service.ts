import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '../../../../../shared/api-paths';
import { map } from 'rxjs/operators';
import { Checkbox } from '../../../../../shared/components/form-inputs/components/checkbox/checkbox';

@Injectable({
    providedIn: 'root'
})
export class CategoriesService {

    constructor(private http: HttpClient) { }

    /**
     * get list of checkbox schema from categories
     * @return Observable
     */
    getCategories(): Observable<any> {

        return this.http.get(apiPaths.categories.getAll).pipe(
            map((categories: any) => {
                return categories.map ((item:any) => {
                    return new Checkbox({
                        key: item.name.replace(/ /g,''),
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

    /**
     * get list of checkbox schema from categories
     * @return Observable
     */
    addNewCategory(categoriesList: any, categoryName: string): Observable<any> {

        categoriesList.push( new Checkbox({
            key: categoryName.replace(/ /g,''),
            label: categoryName,
            value: true,
            config: {
                hideTopLabel: true,
                isCard: true
            }}))

        return this.http.get(apiPaths.categories.getAll).pipe(
            map(() => {
                return categoriesList
            })
        );
    }
}

