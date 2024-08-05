import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ExportableFieldsService } from '../exportable-fields.service';
import { Pagination } from '@shared/models/pagination.model';
import { ExportableField, IncludedExecludedFieldsList } from '@shared/models/exportable-fields.model';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { getPaginationInitials } from '@shared/constants/general';

@Component({
	selector: 'hyr-exportable-fields',
	templateUrl: './exportable-fields.component.html',
	styleUrls: ['./exportable-fields.component.scss'],
})
export class ExportableFieldsComponent implements OnInit {
	document = document;
	list!: IncludedExecludedFieldsList;
	selectedFilter = 'active';
	pagination: Pagination = getPaginationInitials();
	currentlyDraggedIndex = -1;
	canUpdate = false;
	KEEP_TRANSLATIONS_PREFIX: string[] = [
		'job_request_limited',
		'years_of_experience_from',
		'expected_monthly_salary_from',
	];
	type!: string;

	constructor(
		private exportableFieldsService: ExportableFieldsService,
		private translate: TranslateService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.EXPORTABLE_FIELDS_UPDATE);
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.type = params.get('type') as string;
			this.loadFields(this.type);
		});
	}

	loadFields(type: string): void {
		this.exportableFieldsService
			.getList({
				type,
				page: this.pagination?.page,
				sort: 'order:asc',
				limit: 4000,
			})
			.subscribe(
				(res: IncludedExecludedFieldsList) => {
					this.list = res;
				},
				() => {},
				() => {},
			);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage({ value }: { value: number }): void {
		this.setPagination(value, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadFields(this.type);
	}

	onUpdate({
		includedList,
		excludedList,
	}: {
		includedList: ExportableField[];
		excludedList: ExportableField[];
	}): void {
		this.exportableFieldsService.update([...includedList, ...excludedList]).subscribe(
			() => {
				this.toastService.show(this.translate.instant('settings.exportable_fields.updated_successfully'), {
					classname: 'bg-success text-light',
				});
			},
			_ => {},
			() => {},
		);
	}
}
