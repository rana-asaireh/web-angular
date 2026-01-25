import { Injectable } from '@angular/core';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';
import { map, Observable } from 'rxjs';
import { CurrentUserService } from '../current-user/current-user.service';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { StageTemplate, StageTemplateList } from '@shared/models/stages.model';
import { JobSeekerJobsService } from '@modules/job-seeker/jobs/job-seeker-jobs.service';
import { DropdownValueOptionsList } from '@shared/models/dynamic-input-options.model';
import { ElasticResponse, Hit } from '@shared/models/elastic.model';
import { OrgStructureService } from '@modules/admin/org-structure/service/org-structure.service';
import { OrgStructureDocs } from '@shared/models/org-structure';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { Item } from '@shared/models/dropdown-values.model';
import { RolesService } from '@modules/admin/roles/services/roles.service';
import { Role, User } from '@shared/models/user.model';
import { UsersService } from '@modules/admin/users/services/users.service';
import { Params } from '@angular/router';

@Injectable({
	providedIn: 'root',
})
export class DynamicInputOptionsService {
	currentLanguage = '';

	constructor(
		private stageTemplateService: StagesBuilderService,
		private currentUserService: CurrentUserService,
		private getFieldTranslationsPipe: getFieldTranslationPipe,
		private jobSeekerJobsService: JobSeekerJobsService,
		private orgStructureService: OrgStructureService,
		private rolesService: RolesService,
		private usersService: UsersService,
		private http: HttpClient,
	) {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	loadStageTemplates({ params }: { params?: Params }): Observable<StageTemplateList> {
		return this.stageTemplateService.getTemplates({ query: params?.term });
	}

	loadStageTemplateById({ id }: { id: string }): Observable<StageTemplate> {
		return this.stageTemplateService.getTemplateById(id).pipe(
			map(template => {
				template.name = this.getFieldTranslationsPipe.transform(template);
				return template;
			}),
		);
	}

	loadJobPostById({ id }: { id: string }): Observable<{ _id: string; name: string }> {
		return this.jobSeekerJobsService.getJobDetails(id).pipe(
			map(({ _id, basic_details, job_post_number }) => {
				const defaultTitle = basic_details?.title;
				return {
					_id,
					name: `(#${job_post_number}) ${
						basic_details?.translations?.[this.currentLanguage]?.title || defaultTitle
					}`,
				};
			}),
		);
	}

	loadJobPosts({ params }: { params?: URLSearchParams }): Observable<DropdownValueOptionsList> {
		return this.jobSeekerJobsService.getPublicJobsList(params).pipe(
			map((data: ElasticResponse) => ({
				docs: data?.hits?.hits?.map((job: Hit) => {
					const defaultTitle = job?._source?.basic_details?.title;
					return {
						_id: job._id,
						name: `(#${job._source.job_post_number}) ${
							job?._source?.translations?.[this.currentLanguage]?.title || defaultTitle
						}`,
					};
				}),
			})),
		);
	}

	loadOrgStructures({ params }: { params?: Params }): Observable<OrgStructureDocs> {
		const param = { search: params?.term };
		return this.orgStructureService.getCurrentUserOrgStructures(param).pipe(
			map(data => {
				return {
					...data,
					docs: data.docs.map(orgStructure => ({
						...orgStructure,
						label: this.getFieldTranslationsPipe.transform(orgStructure),
					})),
				};
			}),
		);
	}

	loadUserRoles({ params }: { params?: Params }): Observable<ElasticResponse> {
		const param = { name: params?.term };
		return this.rolesService.get(param).pipe(
			map(data => {
				return {
					...data,
					docs: data.docs.map((role: Role) => ({
						...role,
						label: this.getFieldTranslationsPipe.transform(role),
					})),
				};
			}),
		);
	}

	loadRecruiterNames({ params }: { params?: Params }): Observable<any> {
		const param = { role_key: 'recruiter', status: 'all', name: params?.term };
		return this.usersService.getUsersList({ ...param }).pipe(
			map(usersList => {
				return {
					...usersList,
					docs: usersList?.docs?.map((user: User) => ({
						...user,
						name: user?.full_name,
						label: user.full_name,
					})),
				};
			}),
		);
	}

	loadItemById({ id, modal }: { id: string; modal: string }): Observable<Item[]> {
		return this.http.get<Item[]>(apiPaths.admin.dropdownValues.customGetItemById.replace('{modal}', modal), {
			params: { ids: id },
		});
	}

	private loadItemByIdAndSetLabel({ id, modal }: { id: string; modal: string }): Observable<any> {
		return this.loadItemById({ id, modal }).pipe(
			map((data: any) => {
				if (!data || data.length === 0) {
					return null;
				}
				const item = data[0];
				if (modal === 'admins') {
					item.name = item?.full_name;
				} else {
					item.name = this.getFieldTranslationsPipe.transform(item);
				}
				return item;
			}),
		);
	}

	loadOrgStructureById({ id }: { id: string }): Observable<any> {
		return this.loadItemByIdAndSetLabel({ id, modal: 'org-structures' });
	}

	loadUserRoleById({ id }: { id: string }): Observable<any> {
		return this.loadItemByIdAndSetLabel({ id, modal: 'roles' });
	}

	loadRecruiterById({ id }: { id: string }): Observable<any> {
		return this.loadItemByIdAndSetLabel({ id, modal: 'admins' });
	}
}
