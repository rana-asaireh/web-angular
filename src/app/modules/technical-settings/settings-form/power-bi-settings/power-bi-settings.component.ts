import { Component, Input, OnInit } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormGroup } from '@angular/forms';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { TechnicalSettingsService } from '@modules/technical-settings/services/technical-settings.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-power-bi-settings',
	templateUrl: './power-bi-settings.component.html',
	styleUrls: ['./power-bi-settings.component.scss'],
})
export class PowerBiSettingsComponent implements OnInit {
	@Input() formGroup!: FormGroup;
	@Input() websiteSettings!: WebsiteSettings;
	isGenerating = false;

	powerBiEnabled: DynamicInput = {
		key: 'power_bi_enabled',
		label: 'technical_settings.enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		validations: {
			exists: true,
		},
		config: {
			isSwitch: true,
			switchSize: 'sm',
			hideTopLabel: true,
		},
	};
	powerBiApiKey: InputBase<string> = new TextBox({
		key: 'power_bi_api_key',
		type: 'password',
		label: 'technical_settings.power_bi_api_key',
		config: {
			isDisabled: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private technicalSettingsService: TechnicalSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl('power_bi_api_key', this.inputsGenerator.generateFormControl(this.powerBiApiKey));
	}
	openActionConfirmationModal(): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.body = this.translateService.instant(
			'technical_settings.power_bi_api_key_generate_confirmation',
		);
		modalReference.result
			.then(() => {
				this.generateApiKey();
			})
			.catch(() => {
				this.isGenerating = false;
			});
	}

	generateApiKey(): void {
		this.isGenerating = true;
		this.technicalSettingsService.regeneratePowerBiApiKey().subscribe({
			next: (response: any) => {
				this.formGroup.get('power_bi_api_key')?.setValue(response.key);
				this.toastService.showToastMessage({
					message: this.translateService.instant(
						'technical_settings.power_bi_api_key_successfully_generated',
					),
				});
				this.isGenerating = false;
			},
			error: () => {
				this.isGenerating = false;
			},
		});
	}
}
