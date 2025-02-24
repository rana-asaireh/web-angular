import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { FiltersV2Service } from '@modules/v2/search/services/filters-v2.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { HiringProgramService } from '../../services/hiring-program.service';
import { HiringProgramList, HiringProgramModel } from '@shared/models/hiring-programs.model';

@Component({
	selector: 'hyr-hiring-program-list',
	templateUrl: './hiring-program-list.component.html',
	styleUrls: ['./hiring-program-list.component.scss'],
})
export class HiringProgramListComponent implements OnInit {
	canCreate = true;
	canDelete = true;
	canEdit = true;
	hiringPrograms!: HiringProgramList;
	query = '';
	selectedFilter = FilterStatusOptions.ACTIVE;

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
		private hiringProgramService: HiringProgramService,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.activatedRoute.snapshot.queryParams;
			this.selectedFilter = queryParams?.filter || FilterStatusOptions.ACTIVE;
			this.query = queryParams?.term || '';

			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getAllHiringPrograms({ page: this.paginationService.pagination.page });
		});
	}

	getAllHiringPrograms({ page = 1 }: { page?: number }): void {
		this.hiringProgramService
			.getAllHiringPrograms({ page, name: this.query, status: this.selectedFilter, limit: 10 })
			.subscribe(hiringPrograms => {
				this.hiringPrograms = hiringPrograms;
				this.paginationService.setPagination(
					hiringPrograms.page || 1,
					hiringPrograms.totalDocs,
					hiringPrograms.limit,
				);
			});
	}

	changePage({ page }: { page: number }): void {
		this.paginationService.changePage(page);
	}

	searchSubmitted($event: any): void {
		this.query = $event.query;
		this.selectedFilter = $event.filter;
	}

	reset({ formGroup }: { formGroup: FormGroup }): void {
		formGroup.reset();
		this.filtersV2Service.resetFilters(formGroup);
	}

	onEditHiringProgram({ hiringProgram }: { hiringProgram: HiringProgramModel }): void {
		this.router.navigate([`admin/hiring-program/update`, hiringProgram._id]);
	}

	onDeleteHiringProgram({ hiringProgram }: { hiringProgram: HiringProgramModel }): void {
		const modal = this.hiringProgramService.openDeleteModal({ hiringProgram });
		modal.result
			.then(
				() => {
					this.deleteHiringProgram({ hiringProgram });
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	deleteHiringProgram({ hiringProgram }: { hiringProgram: HiringProgramModel }): void {
		this.hiringProgramService.deleteHiringProgram({ hiringProgram }).subscribe(() => {
			this.hiringProgramService.showDeletionToastMessage({ restore: hiringProgram.deleted });
			this.getAllHiringPrograms({ page: this.paginationService.pagination.page });
		});
	}
}
