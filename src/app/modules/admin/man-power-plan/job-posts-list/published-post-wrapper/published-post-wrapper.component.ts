import { Component, OnInit } from '@angular/core';
import { JobPostListService } from '../job-post-list.service';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { DROPDOWN_VALUES_SECTION_TYPES, PAGINATION_INITIALS } from 'src/app/shared/constants';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { SectorsService } from '../../../dropdown-values/sectors/sectors.service';
import { FunctionalAreasService } from '../../../dropdown-values/functional-area/functional-areas.service';
import { DepartmentsService } from '../../../dropdown-values/departments/departments.service';
import { combineLatest, Observable } from 'rxjs';
import { SectorsList } from '@shared/models/sectors.model';
import { FunctionalAreasList } from '@shared/models/functional-areas.model';
import { ItemsList } from '@ng-select/ng-select/lib/items-list';
import { JobTypesService } from '../../../dropdown-values/job-types/job-types.service';
import { UsersService } from '../../../users/services/users.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-published-post-wrapper',
	templateUrl: './published-post-wrapper.component.html',
	styleUrls: ['./published-post-wrapper.component.scss'],
})
export class PublishedPostWrapperComponent implements OnInit {
	jobPosts = [];
	filterSections: any[] = [];
	pagination: Pagination = PAGINATION_INITIALS;
	postCount = 0;

	constructor(
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private sectorsService: SectorsService,
		private functionalAreasService: FunctionalAreasService,
		private departmentsService: DepartmentsService,
		private jobTypesService: JobTypesService,
		private usersService: UsersService,
		private translate: TranslateService,
	) {}

	ngOnInit(): void {
		// this.loadPublishedPosts();
		this.loadFiltersData();
	}

	loadPublishedPosts(): void {
		this.jobPostListService.getJobPosts({ page: this.pagination.page, published: true }).subscribe(
			(data: any) => {
				this.jobPosts = data.docs;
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
			this.pagination = PAGINATION_INITIALS;
		}
	}

	filterFormSubmitted(event: any): void {
		console.log(event);
	}

	loadFiltersData(): void {
		combineLatest([
			this.loadSectors(),
			this.loadFunctionalArea(),
			this.loadDepartments(),
			this.loadJobTypes(),
			this.loadAdmins(),
		]).subscribe(([sectorsList, functionalAreaList, departmentsList, jobTypesList, loadAdmins]) => {
			console.log(sectorsList, functionalAreaList, departmentsList, jobTypesList, loadAdmins);

			this.filterSections = [
				{
					type: 'accordion',
					key: 'sectors',
					title: this.translate.instant('settings.man_power_plan_search.sectors'),
					children: sectorsList.docs.map(sector => {
						return { name: sector.job_post, id: sector._id };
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

	loadDepartments(term?: string): Observable<ItemsList> {
		return this.departmentsService.getDepartmentsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST);
	}

	loadJobTypes(term?: string): Observable<ItemsList> {
		return this.jobTypesService.getJobTypesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST);
	}
	loadAdmins(term?: string): Observable<ItemsList> {
		return this.usersService.getUsersList({ name: term });
	}
}
