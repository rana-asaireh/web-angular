import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { EvaluationFormTheme, EvaluationFormThemeList } from '@shared/models/evaluation-form-theme.model';
import { EvaluationFormLayoutPreviewComponent } from '../../evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-preview/evaluation-form-layout-preview.component';
import { EvaluationFormLayoutService } from '../../evaluation-form-layout-list/evaluation-form-layout.service';
import { EvaluationFormThemeService } from '../evaluation-form-theme.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';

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
	searchQuery: any = {
		name: '',
		status: FilterStatusOptions.ACTIVE,
	};
	isLoading = true;

	constructor(
		private router: Router,
		private modalService: NgbModal,
		private evaluationFormThemeService: EvaluationFormThemeService,
		private evluationFormLayoutService: EvaluationFormLayoutService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery.name = queryParams?.term || '';

			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getAllThemes(this.paginationService.pagination.page);
		});
	}

	initRoles(): void {
		// For now we will not give the user the ability to modify this theme
		this.canCreate = false;
		this.canEdit = false;
		this.canDelete = false;
	}

	getAllThemes(page = 1): void {
		this.isLoading = true;
		this.evaluationFormThemeService
			.getAll({ page, name: this.searchQuery.name, status: FilterStatusOptions.ACTIVE })
			.subscribe(
				data => {
					this.themeList = data;
					this.paginationService.setPagination(data.page || 1, data.totalDocs, data.limit);
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	onEditTheme(theme: EvaluationFormTheme): void {
		this.router.navigate([`admin/evaluation-form/theme/update/${theme._id}`]);
	}

	assignActive(theme: EvaluationFormTheme): void {
		theme.active = true;
		this.evaluationFormThemeService.update(theme._id, theme).subscribe(() => {
			this.getAllThemes();
		});
	}

	previewTheme(theme: EvaluationFormTheme): void {
		if (theme) {
			this.evluationFormLayoutService.getActiveLayout().subscribe(layout => {
				const modal = this.modalService.open(EvaluationFormLayoutPreviewComponent, {
					centered: true,
					scrollable: true,
					size: 'xl',
					windowClass: 'modal-dialog-scrollable',
				});
				modal.componentInstance.content = layout.content;
				modal.componentInstance.categories = this.evaluationFormThemeService.generatePreviewLayoutCategories();
				modal.componentInstance.markingCriteria = this.evaluationFormThemeService.generatePreviewLayoutMarkingCriteria();
				modal.componentInstance.themeContent = theme.content;
				modal.result
					.then(
						() => {},
						() => {},
					)
					.catch(() => {})
					.finally();
			});
		}
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}
}
