import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { apiPaths } from '@shared/api-paths';
import { FilterOptions, PermissionCategory, Role } from '@shared/models/user.model';
import { properCase } from '@shared/utilities/string';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';
import { ADMIN_ROLES, DASHBOARD_CATEGORY_KEY } from '@shared/constants/roles';
import { FormGroup } from '@angular/forms';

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

	getDasboardVisibilityPermissionsIdsWithDashboardView({
		permissionCategories,
	}: {
		permissionCategories: PermissionCategory[];
	}): string {
		//Find Dashboard section
		const dashboardSection = permissionCategories.find(category => category.key === DASHBOARD_CATEGORY_KEY);
		//Get Dashboard View Id
		const dashboardViewId =
			dashboardSection?.permissions.find(permission => permission.name === ADMIN_ROLES.DASHBOARD_VIEW)?._id || '';
		return dashboardViewId;
	}

	enableOrDisableDashboardVisibilitySections({
		formGroup,
		isDashboardViewChecked,
	}: {
		formGroup: FormGroup[];
		isDashboardViewChecked: boolean;
	}): void {
		formGroup.forEach(form => {
			const checkedFormControl = form?.get('checked');
			isDashboardViewChecked ? checkedFormControl?.disable() : checkedFormControl?.enable();
			checkedFormControl?.patchValue(isDashboardViewChecked);
		});
	}

	patchDashboardSectionValues({ dashboardSectionsformGroups }: { dashboardSectionsformGroups: FormGroup[] }): void {
		dashboardSectionsformGroups.forEach(formGroup => {
			const checkedFormControl = formGroup?.get('checked');
			checkedFormControl?.disable();
			checkedFormControl?.patchValue(true);
		});
	}
}
