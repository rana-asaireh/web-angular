import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { AgencyEmployee, AgencyEmployeeFilter, PaginatedEmployeesResponse } from '@shared/models/agency.model';
import { FilterStatusOptions } from '@shared/models/user.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { AgencyEmployeeService } from '../services/agency-employee.service';
import { EmployeeFormModalComponent } from './employee-form-modal/employee-form-modal.component';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';

@Component({
	selector: 'hyr-agency-employees',
	templateUrl: './agency-employees.component.html',
	styleUrls: ['./agency-employees.component.scss'],
})
export class AgencyEmployeesComponent implements OnInit {
	agencyId = '';
	employees!: Partial<PaginatedEmployeesResponse>;
	searchQuery: AgencyEmployeeFilter = {
		query: '',
		status: FilterStatusOptions.ACTIVE,
	};
	form: FormGroup = new FormGroup({});

	constructor(
		private agencyEmployeeService: AgencyEmployeeService,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private toastService: ToastService,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.agencyId = this.activatedRoute.parent?.snapshot.params?.id;
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.activatedRoute.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams?.filter || FilterStatusOptions.ACTIVE,
				query: queryParams?.term || '',
			};
			const page = +(params.get('page') || '1');
			this.loadEmployees(page);
		});
	}

	loadEmployees(page: number): void {
		this.searchQuery.parent = this.agencyId;
		this.searchQuery.page = page;
		this.agencyEmployeeService.getList(this.searchQuery).subscribe((data: PaginatedEmployeesResponse) => {
			this.employees = data;
			console.log('data', data);
			this.paginationService.setPagination(page, data.totalDocs, data.limit);
		});
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
	}

	showEmployeeModal(employee: AgencyEmployee | any = null): void {
		const ref = this.modalService.open(EmployeeFormModalComponent, {
			size: 'lg',
			centered: true,
		});
		ref.componentInstance.agencyId = this.agencyId;
		ref.componentInstance.employee = employee;
		ref.result
			.then((result: boolean) => {
				if (result) {
					this.loadEmployees(this.paginationService.pagination.page);
				}
			})
			.catch(() => {});
	}

	deleteAgencyEmployee(employee: AgencyEmployee): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.header = this.translateService.instant(
			employee.deleted ? 'others.restore' : 'others.delete',
		);
		modal.componentInstance.body = this.translateService.instant(
			employee.deleted
				? 'agency.employees.are_you_sure_want_to_restore_this_employee'
				: 'agency.employees.are_you_sure_want_to_delete_this_employee',
		);

		modal.result
			.then(result => {
				if (result) {
					this.agencyEmployeeService.delete(employee).subscribe(() => {
						this.toastService.show(
							this.translateService.instant(
								employee.deleted
									? 'agency.employees.employee_restored_successfully'
									: 'agency.employees.employee_deleted_successfully',
							),
							{
								classname: 'bg-success text-light',
							},
						);
						this.loadEmployees(this.paginationService.pagination.page);
					});
				}
			})
			.catch(() => {});
	}

	reset(event: FormGroup): void {
		event.reset();
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: { page: 1 },
		});
	}
}
