import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ADMIN_ROLES, getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { EvaluationFormTheme, EvaluationFormThemeList } from '@shared/models/evaluation-form-theme.model';
import { Pagination } from '@shared/models/pagination.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { EvaluationFormThemeService } from '../evaluation-form-theme.service';

@Component({
	selector: 'hyr-evaluation-form-theme-list',
	templateUrl: './evaluation-form-theme-list.component.html',
	styleUrls: ['./evaluation-form-theme-list.component.scss'],
})
export class EvaluationFormThemeListComponent implements OnInit {
	canCreate = false;
	canDelete = false;
	canEdit = false;
	themeList!: EvaluationFormThemeList;
	pagination: Pagination = getPaginationInitials();
	query = '';
	selectedFilter = FilterStatusOptions.ACTIVE;

	constructor(
		private router: Router,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private evaluationFormThemeService: EvaluationFormThemeService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.getAllThemes();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_THEME_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_THEME_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_THEME_DELETE);
	}

	getAllThemes(page = 1): void {
		this.evaluationFormThemeService
			.getAll({ page, name: this.query, status: this.selectedFilter })
			.subscribe(data => {
				this.themeList = data;
				this.setPagination(data.page || 1, data.totalDocs, data.limit);
			});
	}

	onEditTheme(theme: EvaluationFormTheme): void {
		this.router.navigate([`admin/evaluation-form/theme/update/${theme._id}`]);
	}

	onDeleteTheme(theme: EvaluationFormTheme): void {
		const modal = this.modalService.open(ModalComponent);
		if (theme.deleted) {
			modal.componentInstance.body = this.translateService.instant(
				'settings.evaluation_form.theme.evaluation_form_theme_restore_confirmation',
			);
		} else {
			modal.componentInstance.body = this.translateService.instant(
				'settings.evaluation_form.theme.evaluation_form_theme_delete_confirmation',
			);
		}
		modal.result
			.then(
				() => {
					this.deleteTheme(theme._id || '', theme.deleted);
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	deleteTheme(id: string, restore = false): void {
		this.evaluationFormThemeService.delete(id, restore).subscribe(() => {
			if (restore) {
				// restored
				this.toastService.show(
					this.translateService.instant(
						'settings.evaluation_form.theme.evaluation_form_theme_restored_successfully',
					),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
			} else {
				// deleted
				this.toastService.show(
					this.translateService.instant(
						'settings.evaluation_form.theme.evaluation_form_theme_deleted_successfully',
					),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
			}
			this.getAllThemes();
		});
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.getAllThemes(this.pagination.page);
	}

	searchSubmitted($event: any): void {
		this.query = $event.query;
		this.selectedFilter = $event.filter;
		this.getAllThemes();
	}
}
