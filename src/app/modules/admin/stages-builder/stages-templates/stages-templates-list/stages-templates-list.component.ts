import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { StageTemplate, StageTemplateList } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { CreatePopupComponent } from '../../../dropdown-values/popups/popup.component';
import { StagesBuilderService } from '../../stages-builder.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { FormGroup } from '@angular/forms';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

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
	ACTIVE = FilterStatusOptions.ACTIVE;

	constructor(
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private stagesBuilderService: StagesBuilderService,
		private router: Router,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		private filterV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.filter = { filter: queryParams?.filter || this.ACTIVE, query: queryParams?.term || '' };

			this.paginationService.pagination.page = +(params.get('page') || '1');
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
				page: this.paginationService.pagination.page + '',
				query: this.filter.query || '',
				status: this.filter.filter || '',
			})
			.subscribe((res: StageTemplateList) => {
				this.templateList = res;
				this.paginationService.setPagination(this.paginationService.pagination.page, res.totalDocs, res.limit);
			});
	}

	openPopup({ templateToCopyId }: { templateToCopyId?: string } = {}): void {
		const fields = [
			{
				inputName: 'translations',
				fields: [
					{
						inputName: 'AR',
						inputLabel: 'others.name_in_AR',
					},
					{
						inputName: 'EN',
						inputLabel: 'others.name_in_EN',
					},
				],
			},
		];
		const modalRef = this.modalService.open(CreatePopupComponent);
		modalRef.componentInstance.inputs = fields;
		(modalRef.componentInstance.modalSchema as ModalWrapper) = {
			title: templateToCopyId
				? 'settings.stages_builder.templates.copy_template'
				: 'settings.stages_builder.templates.create',
			submitLabel: 'others.submit',
			closeLabel: 'others.cancel',
			isHeaderWithBorder: true,
		};
		modalRef.result
			.then((formValue: any) => {
				const template: StageTemplate = {
					name: formValue?.translations?.EN || formValue?.translations?.AR,
					translations: {
						AR: {
							name: formValue?.translations?.AR,
							inputLabel: 'others.name_in_AR',
						},
						EN: {
							name: formValue?.translations?.EN,
							inputLabel: 'others.name_in_EN',
						},
					},
				};
				const request = templateToCopyId
					? this.stagesBuilderService.copyStageTemplate({
							body: {
								stage_template_id: templateToCopyId || '',
								...template,
							},
					  })
					: this.stagesBuilderService.createTemplate(template);

				request.subscribe(() => {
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

	copyTemplate(template: StageTemplate): void {
		this.openPopup({ templateToCopyId: template._id });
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
							this.paginationService.pagination.page > 1
						) {
							this.paginationService.pagination.page--;
						}
						this.getTemplates();
					});
			})
			.catch(() => {});
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.filterV2Service.resetFilters($event);
	}
}
