import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { StageTemplate, StageTemplateList } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { CreatePopupComponent } from '../../../dropdown-values/popups/popup.component';
import { StagesBuilderService } from '../../stages-builder.service';

@Component({
	selector: 'hyr-stages-templates-list',
	templateUrl: './stages-templates-list.component.html',
	styleUrls: ['./stages-templates-list.component.scss'],
})
export class StagesTemplatesListComponent implements OnInit {
	canCreate = false;
	canEdit = false;
	canDelete = false;
	templateList!: StageTemplateList;
	filter: { query?: string; filter?: string } = {};

	constructor(
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private stagesBuilderService: StagesBuilderService,
		private router: Router,
		private route: ActivatedRoute,
		private location: Location,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.route.snapshot.queryParams;
		this.filter.filter = queryParams?.filter || 'Active';
		this.filter.query = queryParams?.query || '';

		this.route.paramMap.subscribe(params => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
				this.filtersV2Service.pagination.page = pageNum;
			}
			this.getTemplates();
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_TEMPLATE_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_TEMPLATE_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_TEMPLATE_DELETE);
	}

	getTemplates(): void {
		this.stagesBuilderService
			.getTemplates({
				page: this.filtersV2Service.pagination.page + '',
				query: this.filter.query || '',
				status: this.filter.filter || '',
			})
			.subscribe((res: StageTemplateList) => {
				this.templateList = res;
				this.filtersV2Service.setPagination(this.filtersV2Service.pagination.page, res.totalDocs, res.limit);
			});
	}

	openPopup(): void {
		const fields = [
			{
				inputName: 'translations',
				fields: [
					{
						inputName: 'EN',
					},
					{
						inputName: 'AR',
					},
				],
			},
		];
		const modalRef = this.modalService.open(CreatePopupComponent);
		modalRef.componentInstance.inputs = fields;
		modalRef.componentInstance.header = this.translateService.instant('settings.stages_builder.templates.create');
		modalRef.result
			.then((formValue: any) => {
				const template: StageTemplate = {
					name: formValue?.translations?.EN || formValue?.translations?.AR,
					translations: {
						AR: {
							name: formValue?.translations?.AR,
						},
						EN: {
							name: formValue?.translations?.EN,
						},
					},
				};
				this.stagesBuilderService.createTemplate(template).subscribe(() => {
					this.toastService.show(
						this.translateService.instant('settings.stages_builder.templates.template_created_msg'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.getTemplates();
				});
			})
			.catch(() => {});
	}

	updateTemplate(template: StageTemplate): void {
		this.router.navigate([`/admin/stages-builder/templates/update/${template._id}`]);
	}

	deleteTemplate(stageTemplate: StageTemplate): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		const action = stageTemplate?.deleted ? 'restore' : 'delete';
		modalReference.componentInstance.header = this.translateService.instant(
			`settings.stages_builder.templates.${action}_template_confirmation_title`,
		);
		modalReference.componentInstance.body = this.translateService.instant(
			`settings.stages_builder.templates.${action}_template_confirmation_body`,
		);
		modalReference.result
			.then(() => {
				this.stagesBuilderService
					.deleteTemplate(stageTemplate._id || '', stageTemplate.deleted)
					.subscribe(() => {
						this.toastService.show(
							this.translateService.instant(
								`settings.stages_builder.templates.template_${action}_successfully`,
							),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						if (
							this.filter.filter !== FilterStatusOptions.ALL &&
							this.templateList.docs.length === 1 &&
							this.filtersV2Service.pagination.page > 1
						) {
							this.filtersV2Service.pagination.page--;
						}
						this.getTemplates();
					});
			})
			.catch(() => {});
	}

	changePage(event: any): void {
		this.filtersV2Service.changePage(event);
		this.getTemplates();
	}

	searchSubmitted($event: { query: string; filter: string }): void {
		this.location.go(this.router.url);
		this.filter = $event;
		this.changePage(1);
	}
}
