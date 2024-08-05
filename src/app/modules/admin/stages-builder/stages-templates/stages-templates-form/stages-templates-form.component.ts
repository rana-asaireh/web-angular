import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { StageTemplate } from '@shared/models/stages.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { StagesBuilderService } from '../../stages-builder.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CreatePopupComponent } from '../../../dropdown-values/popups/popup.component';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-stages-templates-form',
	templateUrl: './stages-templates-form.component.html',
	styleUrls: ['./stages-templates-form.component.scss'],
})
export class StagesTemplatesFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	stageTemplate!: StageTemplate;
	arName: DynamicInput = {
		key: 'ar',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'settings.stages_builder.templates.ar_name',
		validations: {
			exists: true,
		},
		config: {
			classes: 'mb-3',
		},
	};
	enName: DynamicInput = {
		key: 'en',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'settings.stages_builder.templates.en_name',
		validations: {
			exists: true,
		},
		config: {
			classes: 'mb-3',
		},
	};
	templateId?: string;
	canCreate = false;
	LANGUAGE = LANGUAGE;

	constructor(
		private route: ActivatedRoute,
		private stagesBuilderService: StagesBuilderService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private router: Router,
		public currentUserService: CurrentUserService,
		private modalService: NgbModal,
		private filterV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_BUILDER_CREATE);
		this.route.paramMap.subscribe(params => {
			this.templateId = params.get('templateId') || '';
			this.loadTemplateData();
		});
	}

	loadTemplateData(): void {
		this.stagesBuilderService.getTemplateById(this.templateId || '').subscribe((data: StageTemplate) => {
			this.stageTemplate = data;
			this.formGroup.patchValue({
				ar: data?.translations?.AR?.name,
				en: data?.translations?.EN?.name,
			});
		});
	}

	updateTemplate(): void {
		const fields = [
			{
				inputName: 'translations',
				fields: [
					{
						inputName: 'AR',
						inputLabel: 'others.name_in_AR',
						inputValue: this.stageTemplate.translations?.AR?.name,
					},
					{
						inputName: 'EN',
						inputLabel: 'others.name_in_EN',
						inputValue: this.stageTemplate.translations?.EN?.name,
					},
				],
			},
		];
		const modalRef = this.modalService.open(CreatePopupComponent);
		modalRef.componentInstance.inputs = fields;
		(modalRef.componentInstance.modalSchema as ModalWrapper) = {
			title: 'settings.stages_builder.templates.update',
			submitLabel: 'others.update',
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
						},
						EN: {
							name: formValue?.translations?.EN,
						},
					},
				};
				this.stagesBuilderService.updateTemplate(this.templateId || '', template).subscribe(() => {
					this.toastService.show(
						this.translateService.instant('settings.stages_builder.templates.template_updated_msg'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
				});
				this.loadTemplateData();
			})
			.catch(() => {});
	}

	createStage(): void {
		if (this.templateId) {
			this.router.navigate([`admin/stages-builder/templates/update/${this.templateId}/create`]);
		} else {
			this.router.navigate([`admin/stages-builder/create`]);
		}
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.filterV2Service.resetFilters($event);
	}
}
