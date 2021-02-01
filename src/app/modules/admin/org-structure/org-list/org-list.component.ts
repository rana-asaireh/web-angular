import { Component, OnInit } from '@angular/core';
import { EvaluationForm } from '../../../../shared/models/evaluation-forms.model';
import { OrgStructureService } from '../service/org-structure.service';
import { Pagination } from '../../../../shared/models/pagination.model';
import { ADMIN_ROLES, PAGINATION_INITIALS } from '../../../../shared/constants';
import { Router } from '@angular/router';
import { CurrentUserService } from '../../../../shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-organizations-list',
	templateUrl: './org-list.component.html',
	styleUrls: ['./org-list.component.scss'],
})
export class OrgListComponent implements OnInit {
	organizationList = { docs: [{ _id: '', name: '', levels: [] }], totalDocs: 0, limit: 0 };
	pagination: Pagination = PAGINATION_INITIALS;
	searchQuery: any = {
		name: '',
	};
	alertMessage = '';
	loading = false;
	canCreate = false;
	canEdit = false;

	constructor(
		private orgStructureService: OrgStructureService,
		private currentUserService: CurrentUserService,
		private router: Router,
	) {}

	ngOnInit(): void {
		// get org list
		this.getAllList();

		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_UPDATE);
	}

	getAllList(): any {
		this.orgStructureService.getAll().subscribe(
			data => {
				this.organizationList = data;
				this.setPagination(1, data.totalDocs, data.limit);
			},
			() => {},
		);
	}

	onDelete(form: EvaluationForm): void {
		// TODO:: will be implemented later
		// this.deleteModal(form);
	}

	onEdit(id: string): void {
		this.router.navigate([`admin/org-structure/update/${id}`]);
	}

	submitSearch({ query }: any): void {
		this.loading = true;
		this.searchQuery.name = query;
		this.orgStructureService.getAll({ name: query }).subscribe(res => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.organizationList = res;
			this.loading = false;
		});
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

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);

		this.orgStructureService.getAll({ page: event, name: this.searchQuery.name }).subscribe(
			data => {
				this.organizationList = data;
			},
			() => {},
		);
	}
}
