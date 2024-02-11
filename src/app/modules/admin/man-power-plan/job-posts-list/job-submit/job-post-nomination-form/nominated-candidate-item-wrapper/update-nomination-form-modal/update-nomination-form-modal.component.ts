import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';
import { JobsV2Service } from '@v2/jobs-v2/jobs-v2.service';

@Component({
	selector: 'hyr-update-nomination-form-modal',
	templateUrl: './update-nomination-form-modal.component.html',
	styleUrls: ['./update-nomination-form-modal.component.scss'],
})
export class UpdateNominationFormModalComponent implements OnInit {
	@Input() nominatedCandidate!: NominatedCandidate;
	formGroup: FormGroup = new FormGroup({});
	schemas = this.jobsV2Service.nominationInputs();
	isUpdateButtonDisabled = false;
	modalSchema: ModalWrapper = {
		title: 'man_power_plan.update_candidate',
		submitLabel: 'others.update',
	};

	constructor(
		private inputsGeneratorService: InputsGeneratorService,
		public activeModal: NgbActiveModal,
		private jobsV2Service: JobsV2Service,
	) {}

	ngOnInit(): void {
		const group = this.schemas.reduce((acc, section) => {
			return [...section.sectionInputs, ...acc];
		}, [] as InputBase[]);

		this.formGroup = this.inputsGeneratorService.generateFormGroup(group);
		this.initFormValues();
	}

	initFormValues(): void {
		this.schemas.forEach(section => {
			section.sectionInputs.forEach((item: InputBase) => {
				item.value = this.nominatedCandidate?.[item.key];
				this.formGroup.controls?.[item.key].patchValue(this.nominatedCandidate?.[item.key]);
				if (item.key === 'email' && this.nominatedCandidate.invited) {
					item.config = { ...item.config, isReadOnly: true };
				}
			});
		});
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.value) {
			this.activeModal.close(this.formGroup.value);
		}
	}

	uploadStarted(): void {
		this.isUpdateButtonDisabled = true;
	}

	fileUpdated(): void {
		this.isUpdateButtonDisabled = false;
	}
}
