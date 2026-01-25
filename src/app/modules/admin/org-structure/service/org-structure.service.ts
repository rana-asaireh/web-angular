import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Level, OrgStructure, OrgStructureDocs, Unit } from '@shared/models/org-structure';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { JobPost } from '@shared/models/job-post-item.model';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';

@Injectable({
	providedIn: 'root',
})
export class OrgStructureService {
	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private getFieldTranslation: getFieldTranslationPipe,
	) {}

	/**
	 * get org structure list
	 * @return Observable
	 */
	getAll(filter: {} = {}): Observable<OrgStructureDocs> {
		return this.http.get(apiPaths.admin.orgStructure.getAll, { params: filter }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get org structure item
	 * @return Observable
	 */
	getItem(id: string | null, deleted = false): Observable<OrgStructure> {
		return this.http
			.get<OrgStructure>(
				apiPaths.admin.orgStructure.getItem.replace('{id}', id as string) + `?deleted=${deleted}`,
			)
			.pipe(
				map((data: OrgStructure) => {
					const currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
					data.name = this.getFieldTranslation.transform(data);
					this.translateUnits(data, currentLanguage);
					if (!data?.logo) {
						data.logo = { logo: '', translations: {} };
					}
					return data;
				}),
			);
	}

	/**
	 * create new org structure
	 * @return Observable
	 */
	create(orgStructureFormData: any): Observable<any> {
		return this.http.post(apiPaths.admin.orgStructure.create, orgStructureFormData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update org structure
	 * @return Observable
	 */
	update(evaluationFormData: any, id: string | null): Observable<any> {
		return this.http.put(apiPaths.admin.orgStructure.update.replace('{id}', id as string), evaluationFormData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update org structure
	 * @return Observable
	 */
	patch(subData: Partial<OrgStructure>, id: string): Observable<OrgStructure> {
		return this.http.patch(apiPaths.admin.orgStructure.update.replace('{id}', id), subData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * delete org structure
	 * @return Observable
	 */
	delete(Org: OrgStructure): Observable<any> {
		return this.http
			.delete(`${apiPaths.admin.orgStructure.delete.replace('{id}', Org._id as string)}?_restore=${Org.deleted}`)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	getCurrentUserOrgStructures(params?: any): Observable<OrgStructureDocs> {
		return this.http.get<OrgStructureDocs>(apiPaths.admin.orgStructure.currentUser, params ? { params } : {}).pipe(
			map((data: OrgStructureDocs) => {
				const currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
				data.docs?.forEach((orgStructure: OrgStructure) => {
					orgStructure.name = this.getFieldTranslation.transform(orgStructure);
					this.translateUnits(orgStructure, currentLanguage);
				});
				return data;
			}),
		);
	}

	translateUnits(orgStructure: OrgStructure, currentLanguage: string): void {
		orgStructure.levels?.forEach((level: Level) => {
			level.units?.forEach((unit: Unit) => {
				unit.name = unit.translations?.[currentLanguage]?.name || unit.name;
			});
		});
	}

	fillRecruiters(jobPost: JobPostGETModel): string[] {
		const fullNamePipe = new FullNamePipe();
		const recruiters: Set<string> = new Set();
		jobPost?.basic_details?.recruiters?.forEach((rec: any) => {
			recruiters.add(fullNamePipe.transform(rec));
		});
		return Array.from(recruiters);
	}

	fillHiringMangers(jobPost: JobPostGETModel | JobPost): string[] {
		const hiringManagers: Set<string> = new Set();
		const fullNamePipe = new FullNamePipe();
		if (!jobPost?.basic_details?.hiring_managers?.length) {
			return [];
		}
		for (const mgr of jobPost?.basic_details?.hiring_managers) {
			for (const admin of mgr.admins) {
				const adminSt = fullNamePipe.transform(admin as any);
				hiringManagers.add(adminSt);
			}
		}
		return Array.from(hiringManagers);
	}

	fillBusinessPartners({ jobPost }: { jobPost: JobPostGETModel | JobPost }): string[] {
		const partners = jobPost?.basic_details?.business_partners ?? [];
		if (!partners.length) {
			return [];
		}
		const fullNamePipe = new FullNamePipe();
		const partnersNames = new Set<string>();
		partners.forEach(partner =>
			partner?.admins?.forEach(admin => {
				const name = fullNamePipe.transform(admin);
				if (name) {
					partnersNames.add(name);
				}
			}),
		);
		return Array.from(partnersNames);
	}
}
