import { Component, Input, OnInit } from '@angular/core';
import { JobPostListService } from '../job-post-list.service';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { DROPDOWN_VALUES_SECTION_TYPES, getPaginationInitials } from 'src/app/shared/constants';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { SectorsService } from '../../../dropdown-values/sectors/sectors.service';
import { FunctionalAreasService } from '../../../dropdown-values/functional-area/functional-areas.service';
import { DepartmentsService } from '../../../dropdown-values/departments/departments.service';
import { combineLatest, Observable, of } from 'rxjs';
import { SectorsList } from '@shared/models/sectors.model';
import { FunctionalAreasList } from '@shared/models/functional-areas.model';
import { JobTypesService } from '../../../dropdown-values/job-types/job-types.service';
import { UsersService } from '../../../users/services/users.service';
import { TranslateService } from '@ngx-translate/core';
import { List } from '@shared/models/dropdown-values.model';
import { OrgStructureService } from '../../../org-structure/service/org-structure.service';
import { OrgStructure } from '@shared/models/org-structure';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { catchError } from 'rxjs/operators';
import { FormGroup } from '@angular/forms';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { yearMonthDay } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-published-post-wrapper',
	templateUrl: './published-post-wrapper.component.html',
	styleUrls: ['./published-post-wrapper.component.scss'],
})
export class PublishedPostWrapperComponent implements OnInit {
	@Input() events: Observable<void> | undefined;
	jobPostsList: any = {};
	filterSections: any[] = [];
	pagination: Pagination = getPaginationInitials();
	postCount = 0;
	statuses: any[] = [];
	userOrgStructures: OrgStructure[] = [];
	form: FormGroup = new FormGroup({});
	reloadSubscription: any;

	constructor(
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private sectorsService: SectorsService,
		private functionalAreasService: FunctionalAreasService,
		private departmentsService: DepartmentsService,
		private jobTypesService: JobTypesService,
		private usersService: UsersService,
		private translate: TranslateService,
		private orgStructureService: OrgStructureService,
		private fullNamePipe: FullNamePipe,
		private modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.loadPublishedPosts();
		this.loadFiltersData();
		if (this.events) {
			this.reloadSubscription = this.events?.subscribe(() => this.loadPublishedPosts());
		}
	}

	loadPublishedPosts(params = []): void {
		this.jobPostListService
			.getJobPosts({ page: this.pagination.page, params: [...params, { name: 'published', value: true }] })
			.subscribe(
				(data: any) => {
					this.jobPostsList = data;
					this.postCount = data.totalDocs;
					this.setPagination(data.page, data.totalDocs, data.limit);
				},
				(error: any) => {
					this.toastService.show(error?.error?.message, {
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
				},
			);
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadPublishedPosts();
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		} else {
			this.pagination = getPaginationInitials();
		}
	}

	filterFormSubmitted(event: any): void {
		const filterFormValue = event.formGroupValue ? event.formGroupValue : event;
		let filterArray = [] as any;
		// add name filter
		filterArray.push({ name: 'title', value: filterFormValue.query ? filterFormValue.query : '' });
		// add date filter
		if (filterFormValue.datePublished) {
			if (filterFormValue.datePublished.dateFrom) {
				filterArray.push({
					name: 'published_from',
					value: filterFormValue.datePublished.dateFrom
						? yearMonthDay(filterFormValue.datePublished.dateFrom)
						: undefined,
				});
			}
			if (filterFormValue.datePublished.dateTo) {
				filterArray.push({
					name: 'published_to',
					value: filterFormValue.datePublished.dateTo
						? yearMonthDay(filterFormValue.datePublished.dateTo)
						: undefined,
				});
			}
		}
		if (filterFormValue) {
			// add selected sections
			this.addSelectedSection(filterFormValue, filterArray, 'status', 'statuses');
			this.addSelectedSection(filterFormValue, filterArray, 'sectors', 'sectors');
			this.addSelectedSection(filterFormValue, filterArray, 'functionalAreas', 'functional_areas');
			this.addSelectedSection(filterFormValue, filterArray, 'byUsers', 'by_users');
			this.addSelectedSection(filterFormValue, filterArray, 'jobTypes', 'job_types');
			this.addSelectedSection(filterFormValue, filterArray, 'orgStructures', 'org_structures');
			// add selected units
			const orgStructures = Object.keys(filterFormValue.orgStructures);
			// now, loop through selected org and add there levels
			for (const key of orgStructures) {
				const selectedOrgStructure = this.userOrgStructures.find(orgStructure => {
					return orgStructure._id === key && filterFormValue.orgStructures[key];
				});
				// now we need to loop through the levels
				if (selectedOrgStructure) {
					selectedOrgStructure.levels.forEach(level => {
						this.addSelectedSection(filterFormValue, filterArray, level._id, 'units');
					});
				}
			}
		}
		filterArray = filterArray.filter((filter: any) => !filter.value.includes('selectAll'));
		this.loadPublishedPosts(filterArray);
	}

	addSelectedSection(
		filterFormValue: any,
		filtersArray: any[],
		sectionName: string,
		backEndFilterName: string,
	): void {
		const selectAll = filterFormValue['selectAll' + sectionName];
		if (!selectAll && filterFormValue[sectionName]) {
			Object.keys(filterFormValue[sectionName]).forEach(key => {
				if (filterFormValue[sectionName][key]) {
					filtersArray.push({ name: backEndFilterName, value: key.replace('published_wrapper_', '') });
				}
			});
		}
	}

	searchUpdated(event: any): void {
		if (event.key === 'sectors') {
			this.loadSectors(event?.event?.control?.value).subscribe((data: any) => {
				const section = this.getFilterSectionByKey(event.key);
				section.children = this.getSectionChildren(data);
				this.reSetFilterSections();
			});
		} else if (event.key === 'functionalAreas') {
			this.loadFunctionalArea(event?.event?.control?.value).subscribe((data: any) => {
				const section = this.getFilterSectionByKey(event.key);
				section.children = this.getSectionChildren(data);
				this.reSetFilterSections();
			});
		} else if (event.key === 'byUsers') {
			this.loadAdmins(event?.event?.control?.value).subscribe((data: any) => {
				const section = this.getFilterSectionByKey(event.key);
				section.children = data.docs.map((item: any) => {
					return { name: this.fullNamePipe.transform(item), id: item._id };
				});
				this.reSetFilterSections();
			});
		} else if (event.key === 'jobTypes') {
			this.loadJobTypes(event?.event?.control?.value).subscribe((data: any) => {
				const section = this.getFilterSectionByKey(event.key);
				section.children = this.getSectionChildren(data);
				this.reSetFilterSections();
			});
		}
	}

	reSetFilterSections(): void {
		// this is a trick to make left-side-filter component detect the changes
		const sectionsTemp = JSON.parse(JSON.stringify(this.filterSections));
		this.filterSections = sectionsTemp;
	}

	getFilterSectionByKey(key: string): any {
		return this.filterSections.find(section => section.key === key);
	}

	filterChanged({ section, formGroupValue }: any): void {
		const organizationStructureSectionPosition = this.filterSections.findIndex(
			sectionObj => sectionObj.key === 'orgStructures',
		);
		if (section.key === 'orgStructures') {
			if (formGroupValue.orgStructures) {
				const keys = Object.keys(formGroupValue.orgStructures);

				// here we need to loop through levels and if level org structure is not selected, we need to remove that level section
				this.filterSections = this.filterSections.filter(sectionObject => {
					// return it if it not a level or if it a level and its ogr is selected
					return !sectionObject.orgStructureId;
				});

				// now, loop through selected org and add there levels if they are not added
				for (const key of keys) {
					const selectedOrgStructure = this.userOrgStructures.find(orgStructure => {
						return orgStructure._id === key && formGroupValue.orgStructures[key];
					});
					// now we need to loop through the levels and make sure they are exist
					if (selectedOrgStructure) {
						selectedOrgStructure.levels.forEach((level, index) => {
							const existingLevel = this.filterSections.find(sectionObj => sectionObj.key === level._id);
							if (!existingLevel) {
								this.filterSections.splice(organizationStructureSectionPosition + 1 + index, 0, {
									// this causes a bug
									type: 'accordion',
									key: level._id,
									orgStructureId: level.org_structure,
									title: level.name,
									hideSearchBar: true,
									children: level.units.map(unit => {
										return { name: unit.name, id: 'published_wrapper_' + unit._id };
									}),
								});
							}
						});
					}
				}
			} else {
				// remove all levels
				this.filterSections = this.filterSections.filter(sectionObject => {
					// return it if it not a level
					return !sectionObject.orgStructureId;
				});
			}
		}

		this.filterFormSubmitted(formGroupValue);
	}

	orgStructureSelectionChange(event: any): void {
		if (!event.id) {
			return;
		}
		const orgStructure = this.getSelectedOrgStructure(event.id);
		if (orgStructure) {
			for (const level of orgStructure.levels) {
				const section = {
					type: 'accordion',
					key: level._id,
					title: level.name,
					children: [],
				};
				for (const unit of level.units) {
					(section.children as Array<any>).push({ name: unit.name, id: unit._id });
				}
				this.filterSections.push(section);
			}
		}
	}

	loadFiltersData(): void {
		combineLatest([
			this.loadSectors().pipe(catchError(error => of(error))),
			this.loadFunctionalArea().pipe(catchError(error => of(error))),
			this.loadAdmins().pipe(catchError(error => of(error))),
			this.loadJobTypes().pipe(catchError(error => of(error))),
			this.loadOrganizationStructures().pipe(catchError(error => of(error))),
			this.loadStatuses().pipe(catchError(error => of(error))),
		]).subscribe(([sectorsList, functionalAreaList, adminsList, jobTypesList, orgStructures, statuses]) => {
			this.userOrgStructures = orgStructures;
			statuses = statuses.filter((status: any) => status.name.includes('Published'));
			this.filterSections = [
				{
					type: 'accordion',
					key: 'sectors',
					title: this.translate.instant('man_power_plan.sectors'),
					children: this.getSectionChildren(sectorsList),
				},
				{
					type: 'accordion',
					key: 'functionalAreas',
					title: this.translate.instant('man_power_plan.functional_areas'),
					children: this.getSectionChildren(functionalAreaList),
				},
				{
					type: 'accordion',
					key: 'byUsers',
					title: this.translate.instant('man_power_plan.by_users'),
					children: adminsList.docs.map((item: any) => {
						return { name: this.fullNamePipe.transform(item), id: item._id };
					}),
				},
				{
					type: 'accordion',
					key: 'jobTypes',
					title: this.translate.instant('man_power_plan.job_types'),
					children: this.getSectionChildren(jobTypesList),
				},
				{
					type: 'accordion',
					key: 'orgStructures',
					hideSearchBar: true,
					title: this.translate.instant('man_power_plan.orgStructures'),
					children: orgStructures.map((item: any) => {
						return { name: item.name, id: item._id };
					}),
				},
				{
					type: 'accordion',
					key: 'datePublished',
					hideSearchBar: true,
					title: this.translate.instant('man_power_plan.date_published'),
					isDateRange: true,
				},
				{
					type: 'accordion',
					key: 'status',
					hideSearchBar: true,
					title: this.translate.instant('man_power_plan.status'),
					isStatus: true,
					children: statuses.map((item: any) => {
						return { name: item.name, id: item._id };
					}),
				},
			];
		});
	}

	loadSectors(term?: string): Observable<SectorsList> {
		return this.sectorsService.getSectorsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST);
	}

	loadFunctionalArea(term?: string): Observable<FunctionalAreasList> {
		return this.functionalAreasService.getFunctionalAreasList(
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
		);
	}

	loadDepartments(term?: string): Observable<List> {
		return this.departmentsService.getDepartmentsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST);
	}

	loadJobTypes(term?: string): Observable<List> {
		return this.jobTypesService.getJobTypesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST);
	}

	loadAdmins(term?: string): Observable<List> {
		return this.usersService.getUsersList({ name: term });
	}

	loadStatuses(): Observable<List> {
		return this.jobPostListService.getStatuses();
	}

	loadOrganizationStructures(): Observable<OrgStructure[]> {
		return this.orgStructureService.getCurrentUserOrgStructures();
	}

	getSectionChildren(
		list: any,
	): {
		name: string;
		id: string;
	}[] {
		return list.docs.map((item: any) => {
			return { name: item.job_post || item.name, id: item._id };
		});
	}

	getSelectedOrgStructure(id: string): OrgStructure | undefined {
		return this.userOrgStructures.find(orgStructure => {
			return orgStructure._id === id;
		});
	}

	deleteJobPostItem(jobPostId: string): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translate.instant(
			'man_power_plan.delete_job_post_confirmation_title',
		);
		modalReference.componentInstance.body = this.translate.instant(
			'man_power_plan.delete_job_post_confirmation_body',
		);
		modalReference.result.then(
			() => {
				this.jobPostListService.deleteJobPost(jobPostId).subscribe(
					() => {
						this.toastService.show(this.translate.instant('man_power_plan.deleted_successfully'), {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.loadPublishedPosts();
					},
					error => {
						this.toastService.show(error?.error?.message, {
							classname: 'bg-danger text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
					},
				);
			},
			() => {},
		);
	}
}
