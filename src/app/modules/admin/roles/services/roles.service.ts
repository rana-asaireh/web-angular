import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { apiPaths } from '@shared/api-paths';
import { FilterOptions, PermissionCategory, Role } from '@shared/models/user.model';
import { properCase } from '@shared/utilities/string';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';
import { Option } from '@shared/models/dynamic-input.model';

@Injectable({
	providedIn: 'root',
})
export class RolesService {
	constructor(
		private http: HttpClient,
		public currentUserService: CurrentUserService,
		private translateService: TranslateService,
	) {}

	get(options: FilterOptions): Observable<any> {
		const id = options?.id;
		delete options.id;
		options.sort = 'fixed:-1';
		return this.http.get(`${apiPaths.admin.roles}` + (id ? `/${id}` : ''), { params: options as any });
	}
	delete(role: Role): Observable<any> {
		return this.http.delete(`${apiPaths.admin.roles}/${role._id}?_restore=${role.deleted}`);
	}

	create(formData: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.roles}`, formData);
	}

	update(id: string, formData: {}): Observable<any> {
		return this.http.put(`${apiPaths.admin.roles}/${id}`, formData);
	}

	getPermissions(): Observable<any> {
		return this.http.get(`${apiPaths.admin.permissions}`).pipe(
			map((categories: any) => {
				return categories.map((item: any) => {
					return {
						key: item._id,
						label: item._id,
						permissions: item.permissions,
						icon: item.icon,
					};
				});
			}),
		);
	}

	getRoleNameByLanguage({ roles }: { roles: Role[] }): string {
		if (!roles?.length) {
			return '';
		}
		const currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		const translatedComma = this.translateService.instant('others.comma_v4');
		return roles
			.filter(({ hidden }) => !hidden)
			.map(({ name, translations }) => {
				return properCase(translations?.[currentLanguage]?.name || name);
			})
			.join(translatedComma);
	}

	getPermissionId({
		permissionCategories,
		permissionName,
		categoryKey,
	}: {
		permissionCategories: PermissionCategory[];
		permissionName: string;
		categoryKey: string;
	}): string {
		//Find category section
		const categorySection = permissionCategories.find(category => category.key === categoryKey);
		//Get Permssion Id
		return categorySection?.permissions.find(permission => permission.name === permissionName)?._id || '';
	}

	mapRolesToOptions({ roles }: { roles: Role[] }): Option[] {
		const currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		return roles.map(({ _id, name, translations }) => {
			return {
				_id,
				option: translations?.[currentLanguage]?.name || name,
			};
		});
	}
}
